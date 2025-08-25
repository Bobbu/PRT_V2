"""
Client for calling GMC API from PRT API.
Handles HTTP requests to internal GMC API service.
"""

import json
import logging
import os
import requests
from typing import Dict, Any, List, Optional

logger = logging.getLogger()
logger.setLevel(logging.INFO)

class GmcApiError(Exception):
    """Exception for GMC API errors."""
    pass

class GmcClient:
    """Client for internal GMC API service."""
    
    def __init__(self):
        self.base_url = os.environ.get('GMC_API_URL', 'https://api.example.com/dev')
        self.api_key = os.environ.get('GMC_API_KEY', 'dev-key')
        self.timeout = 30
        
    def _make_request(self, method: str, path: str, **kwargs) -> Dict[str, Any]:
        """
        Make authenticated request to GMC API.
        
        Args:
            method: HTTP method (GET, PUT, POST, DELETE)
            path: API path (e.g., '/jobs')
            **kwargs: Additional arguments for requests
            
        Returns:
            Parsed JSON response
            
        Raises:
            GmcApiError: If request fails
        """
        url = f"{self.base_url}{path}"
        headers = kwargs.get('headers', {})
        headers.update({
            'X-API-Key': self.api_key,
            'Content-Type': 'application/json'
        })
        kwargs['headers'] = headers
        kwargs['timeout'] = self.timeout
        
        try:
            logger.info(f"GMC API {method} {url}")
            response = requests.request(method, url, **kwargs)
            response.raise_for_status()
            return response.json()
            
        except requests.exceptions.Timeout:
            raise GmcApiError("GMC API request timed out")
        except requests.exceptions.RequestException as e:
            logger.error(f"GMC API request failed: {str(e)}")
            raise GmcApiError(f"GMC API request failed: {str(e)}")
        except json.JSONDecodeError:
            raise GmcApiError("GMC API returned invalid JSON")
    
    def get_jobs(self, partner_company: Optional[str] = None, 
                 status_filter: Optional[str] = None,
                 limit: int = 10, offset: int = 0) -> Dict[str, Any]:
        """
        Get jobs from GMC API.
        
        Args:
            partner_company: Filter by partner company (None for admins)
            status_filter: Filter by job status
            limit: Maximum jobs to return
            offset: Pagination offset
            
        Returns:
            Job data with pagination info
        """
        params = {
            'limit': limit,
            'offset': offset
        }
        
        if partner_company:
            params['partner_company'] = partner_company
            
        if status_filter:
            params['status'] = status_filter
        
        return self._make_request('GET', '/jobs', params=params)
    
    def enable_jobs(self, job_ids: List[str], partner_company: Optional[str] = None) -> Dict[str, Any]:
        """
        Enable/resume jobs via GMC API.
        
        Args:
            job_ids: List of job IDs to enable
            partner_company: Partner company for security filtering
            
        Returns:
            Results of enable operations
        """
        data = {
            'job_ids': job_ids
        }
        
        if partner_company:
            data['partner_company'] = partner_company
        
        return self._make_request('PUT', '/jobs/enable', json=data)