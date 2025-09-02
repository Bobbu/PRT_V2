#!/bin/bash

# Comprehensive API Test Suite for User Management Subsystem
# Tests all endpoints with automatic setup and teardown

# Remove set -e to handle errors gracefully
# set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration - Load from environment or use defaults
USER_POOL_ID="${USER_POOL_ID:-us-east-1_syhuL7QVq}"
CLIENT_ID="${CLIENT_ID:-3l05v1too8dp79fmmicuefg4au}"
API_URL="${API_URL:-https://hruupk3q5c.execute-api.us-east-1.amazonaws.com/dev}"
REGION="${AWS_REGION:-us-east-1}"

# Test data - use existing admin user initially
TEST_ADMIN_USER="admin"
TEST_ADMIN_EMAIL="admin@example.com"  
TEST_ADMIN_PASSWORD="TestPass123!"
TEST_PARTNER="test_partner_$(date +%s)"
TEST_USER="test_user_$(date +%s)"
TEST_USER_EMAIL="test.user.$(date +%s)@example.com"

# Tracking arrays for cleanup
CREATED_USERS=()
CREATED_PARTNERS=()
CREATED_GROUPS=()

# JWT Token (will be set after authentication)
JWT_TOKEN=""

# Test results
TESTS_PASSED=0
TESTS_FAILED=0

# Test user variable
TEST_USER=""

# Utility functions
log_info() {
    echo -e "${BLUE}ℹ ${NC} $1"
}

log_success() {
    echo -e "${GREEN}✅${NC} $1"
    ((TESTS_PASSED++))
}

log_error() {
    echo -e "${RED}❌${NC} $1"
    ((TESTS_FAILED++))
}

log_warning() {
    echo -e "${YELLOW}⚠️ ${NC} $1"
}

# Parse HTTP response with status code
parse_http_response() {
    local response="$1"
    HTTP_CODE=$(echo "$response" | grep -o "HTTPSTATUS:[0-9]*" | cut -d: -f2)
    BODY=$(echo "$response" | sed 's/HTTPSTATUS:[0-9]*$//')
}

# Cleanup function
cleanup() {
    echo ""
    log_info "Starting cleanup..."
    
    # Delete test users (except the test admin, we'll delete it last)
    for user in "${CREATED_USERS[@]}"; do
        if [ "$user" != "$TEST_ADMIN_USER" ]; then
            log_info "Deleting user: $user"
            aws cognito-idp admin-delete-user \
                --user-pool-id "$USER_POOL_ID" \
                --username "$user" \
                2>/dev/null || log_warning "User $user already deleted or not found"
        fi
    done
    
    # Delete test partner groups
    for group in "${CREATED_GROUPS[@]}"; do
        log_info "Deleting group: $group"
        aws cognito-idp delete-group \
            --user-pool-id "$USER_POOL_ID" \
            --group-name "$group" \
            2>/dev/null || log_warning "Group $group already deleted or not found"
    done
    
    # Note: We don't delete the admin user as it's the permanent system admin
    log_info "Preserving system admin user: $TEST_ADMIN_USER"
    
    log_success "Cleanup completed"
}

# Setup function
setup() {
    echo -e "${GREEN}🚀 User Management API Test Suite${NC}"
    echo "================================================"
    echo "User Pool ID: $USER_POOL_ID"
    echo "Client ID: $CLIENT_ID"
    echo "API URL: $API_URL"
    echo "Region: $REGION"
    echo "================================================"
    echo ""
    
    log_info "Setting up test environment..."
    
    # Use existing admin user and set a known password
    log_info "Setting password for existing admin user: $TEST_ADMIN_USER"
    aws cognito-idp admin-set-user-password \
        --user-pool-id "$USER_POOL_ID" \
        --username "$TEST_ADMIN_USER" \
        --password "$TEST_ADMIN_PASSWORD" \
        --permanent \
        > /dev/null
    
    # Note: Don't add to CREATED_USERS since we don't want to delete the admin user
    
    # Authenticate and get JWT token (back to IdToken)
    log_info "Authenticating test admin..."
    AUTH_RESPONSE=$(aws cognito-idp initiate-auth \
        --auth-flow USER_PASSWORD_AUTH \
        --client-id "$CLIENT_ID" \
        --auth-parameters USERNAME="$TEST_ADMIN_USER",PASSWORD="$TEST_ADMIN_PASSWORD" \
        --query 'AuthenticationResult.IdToken' \
        --output text)
    
    if [ -z "$AUTH_RESPONSE" ] || [ "$AUTH_RESPONSE" == "None" ]; then
        log_error "Failed to authenticate test admin"
        exit 1
    fi
    
    JWT_TOKEN="$AUTH_RESPONSE"
    log_success "Test admin authenticated successfully"
    
    # Debug: Show token info (first few chars only for security)
    log_info "JWT Token received (showing first 50 chars): ${JWT_TOKEN:0:50}..."
    
    # Try to decode the payload for debugging
    PAYLOAD=$(echo "$JWT_TOKEN" | cut -d. -f2)
    # Add padding if needed for base64 decode
    while [ $((${#PAYLOAD} % 4)) -ne 0 ]; do
        PAYLOAD="${PAYLOAD}="
    done
    
    DECODED=$(echo "$PAYLOAD" | base64 -d 2>/dev/null | jq . 2>/dev/null || echo "Unable to decode")
    if [ "$DECODED" != "Unable to decode" ]; then
        log_info "Token includes groups: $(echo "$DECODED" | jq -r '.["cognito:groups"] // "No groups found"')"
    fi
    echo ""
}

# Test functions
test_list_partners() {
    log_info "Testing GET /partners..."
    
    RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" -X GET \
        -H "Authorization: Bearer $JWT_TOKEN" \
        "$API_URL/partners")
    
    HTTP_CODE=$(echo "$RESPONSE" | grep -o "HTTPSTATUS:[0-9]*" | cut -d: -f2)
    BODY=$(echo "$RESPONSE" | sed 's/HTTPSTATUS:[0-9]*$//')
    
    if [ "$HTTP_CODE" == "200" ]; then
        log_success "GET /partners returned 200"
        echo "  Partners found: $(echo "$BODY" | jq -r '.count')"
    else
        log_error "GET /partners failed with status $HTTP_CODE"
        echo "  Response: $BODY"
    fi
}

test_create_partner() {
    log_info "Testing POST /partners..."
    
    RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
        -H "Authorization: Bearer $JWT_TOKEN" \
        -H "Content-Type: application/json" \
        -d "{
            \"partner_id\": \"$TEST_PARTNER\",
            \"partner_name\": \"Test Partner Company\",
            \"owner_email\": \"owner.$TEST_PARTNER@example.com\",
            \"owner_name\": \"Test Owner\"
        }" \
        "$API_URL/partners")
    
    HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
    BODY=$(echo "$RESPONSE" | head -n -1)
    
    if [ "$HTTP_CODE" == "201" ]; then
        log_success "POST /partners returned 201"
        # Track created groups for cleanup
        CREATED_GROUPS+=("${TEST_PARTNER}_owner")
        CREATED_GROUPS+=("${TEST_PARTNER}_managers")
        CREATED_GROUPS+=("${TEST_PARTNER}_team_members")
        # Track owner user if created
        OWNER_USERNAME=$(echo "$BODY" | jq -r '.owner_username')
        if [ "$OWNER_USERNAME" != "null" ]; then
            CREATED_USERS+=("$OWNER_USERNAME")
        fi
        CREATED_PARTNERS+=("$TEST_PARTNER")
    else
        log_error "POST /partners failed with status $HTTP_CODE"
        echo "  Response: $BODY"
    fi
}

test_list_users() {
    log_info "Testing GET /users..."
    
    RESPONSE=$(curl -s -w "\n%{http_code}" -X GET \
        -H "Authorization: Bearer $JWT_TOKEN" \
        "$API_URL/users")
    
    HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
    BODY=$(echo "$RESPONSE" | head -n -1)
    
    if [ "$HTTP_CODE" == "200" ]; then
        log_success "GET /users returned 200"
        echo "  Users found: $(echo "$BODY" | jq -r '.count')"
    else
        log_error "GET /users failed with status $HTTP_CODE"
        echo "  Response: $BODY"
    fi
}

test_list_users_with_filter() {
    log_info "Testing GET /users with partner filter..."
    
    RESPONSE=$(curl -s -w "\n%{http_code}" -X GET \
        -H "Authorization: Bearer $JWT_TOKEN" \
        "$API_URL/users?partner=$TEST_PARTNER")
    
    HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
    BODY=$(echo "$RESPONSE" | head -n -1)
    
    if [ "$HTTP_CODE" == "200" ]; then
        log_success "GET /users?partner=$TEST_PARTNER returned 200"
        echo "  Users found for test partner: $(echo "$BODY" | jq -r '.count')"
    else
        log_error "GET /users with filter failed with status $HTTP_CODE"
        echo "  Response: $BODY"
    fi
}

test_create_user() {
    log_info "Testing POST /users..."
    
    RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
        -H "Authorization: Bearer $JWT_TOKEN" \
        -H "Content-Type: application/json" \
        -d "{
            \"email\": \"$TEST_USER_EMAIL\",
            \"role\": \"team_members\",
            \"partner_id\": \"$TEST_PARTNER\",
            \"send_invite\": false,
            \"temporary_password\": \"TempPass123!\"
        }" \
        "$API_URL/users")
    
    HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
    BODY=$(echo "$RESPONSE" | head -n -1)
    
    if [ "$HTTP_CODE" == "201" ]; then
        log_success "POST /users returned 201"
        TEST_USER=$(echo "$BODY" | jq -r '.username')
        CREATED_USERS+=("$TEST_USER")
        echo "  Created user: $TEST_USER"
    else
        log_error "POST /users failed with status $HTTP_CODE"
        echo "  Response: $BODY"
    fi
}

test_update_user() {
    log_info "Testing PUT /users/{username}..."
    
    if [ -z "$TEST_USER" ] || [ "$TEST_USER" == "null" ]; then
        log_warning "Skipping update test - no test user created"
        return
    fi
    
    RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT \
        -H "Authorization: Bearer $JWT_TOKEN" \
        -H "Content-Type: application/json" \
        -d "{
            \"role\": \"managers\"
        }" \
        "$API_URL/users/$TEST_USER")
    
    HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
    BODY=$(echo "$RESPONSE" | head -n -1)
    
    if [ "$HTTP_CODE" == "200" ]; then
        log_success "PUT /users/$TEST_USER returned 200"
        echo "  Updates: $(echo "$BODY" | jq -r '.updates[]')"
    else
        log_error "PUT /users/$TEST_USER failed with status $HTTP_CODE"
        echo "  Response: $BODY"
    fi
}

test_delete_user() {
    log_info "Testing DELETE /users/{username}..."
    
    if [ -z "$TEST_USER" ] || [ "$TEST_USER" == "null" ]; then
        log_warning "Skipping delete test - no test user created"
        return
    fi
    
    RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE \
        -H "Authorization: Bearer $JWT_TOKEN" \
        "$API_URL/users/$TEST_USER")
    
    HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
    BODY=$(echo "$RESPONSE" | head -n -1)
    
    if [ "$HTTP_CODE" == "200" ]; then
        log_success "DELETE /users/$TEST_USER returned 200"
        # Remove from cleanup list since we already deleted it
        CREATED_USERS=("${CREATED_USERS[@]/$TEST_USER/}")
    else
        log_error "DELETE /users/$TEST_USER failed with status $HTTP_CODE"
        echo "  Response: $BODY"
    fi
}

test_unauthorized_access() {
    log_info "Testing unauthorized access (no token)..."
    
    RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/users")
    HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
    
    if [ "$HTTP_CODE" == "401" ]; then
        log_success "Unauthorized request correctly returned 401"
    else
        log_error "Unauthorized request returned $HTTP_CODE instead of 401"
    fi
}

test_non_admin_restrictions() {
    log_info "Testing non-admin user restrictions..."
    
    # Create a non-admin user for this test
    NON_ADMIN_USER="test_nonadmin_$(date +%s)"
    NON_ADMIN_EMAIL="nonadmin.$(date +%s)@example.com"
    NON_ADMIN_PASSWORD="NonAdmin123!"
    
    # Create user
    aws cognito-idp admin-create-user \
        --user-pool-id "$USER_POOL_ID" \
        --username "$NON_ADMIN_USER" \
        --user-attributes Name=email,Value="$NON_ADMIN_EMAIL" Name=email_verified,Value=true \
        --message-action SUPPRESS \
        --temporary-password "$NON_ADMIN_PASSWORD" \
        > /dev/null
    
    CREATED_USERS+=("$NON_ADMIN_USER")
    
    # Set permanent password
    aws cognito-idp admin-set-user-password \
        --user-pool-id "$USER_POOL_ID" \
        --username "$NON_ADMIN_USER" \
        --password "$NON_ADMIN_PASSWORD" \
        --permanent \
        > /dev/null
    
    # Add to test partner as manager
    aws cognito-idp admin-add-user-to-group \
        --user-pool-id "$USER_POOL_ID" \
        --username "$NON_ADMIN_USER" \
        --group-name "${TEST_PARTNER}_managers" \
        > /dev/null
    
    # Authenticate
    NON_ADMIN_TOKEN=$(aws cognito-idp initiate-auth \
        --auth-flow USER_PASSWORD_AUTH \
        --client-id "$CLIENT_ID" \
        --auth-parameters USERNAME="$NON_ADMIN_USER",PASSWORD="$NON_ADMIN_PASSWORD" \
        --query 'AuthenticationResult.IdToken' \
        --output text)
    
    # Try to create a partner (should fail)
    RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
        -H "Authorization: Bearer $NON_ADMIN_TOKEN" \
        -H "Content-Type: application/json" \
        -d "{
            \"partner_id\": \"should_fail\",
            \"partner_name\": \"Should Fail\"
        }" \
        "$API_URL/partners")
    
    HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
    
    if [ "$HTTP_CODE" == "403" ]; then
        log_success "Non-admin correctly denied partner creation (403)"
    else
        log_error "Non-admin partner creation returned $HTTP_CODE instead of 403"
    fi
}

# Main test execution
main() {
    setup
    
    # Set up trap for cleanup on exit (after setup is complete)
    trap cleanup EXIT
    
    echo -e "${BLUE}Running API Tests...${NC}"
    echo "================================================"
    
    # Run all tests
    test_list_partners
    test_create_partner
    test_list_users
    test_list_users_with_filter
    test_create_user
    test_update_user
    test_delete_user
    test_unauthorized_access
    test_non_admin_restrictions
    
    echo ""
    echo "================================================"
    echo -e "${GREEN}Test Results:${NC}"
    echo "  Passed: $TESTS_PASSED"
    echo "  Failed: $TESTS_FAILED"
    
    if [ $TESTS_FAILED -eq 0 ]; then
        echo -e "${GREEN}✅ All tests passed!${NC}"
        exit 0
    else
        echo -e "${RED}❌ Some tests failed${NC}"
        exit 1
    fi
}

# Run tests
main