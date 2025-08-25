# Requirements for PRT_V2

This document lists the essential reqirements for prt_v2, essentially a simplified way for printing partners to oversee what jobs are in process as well as have any jobs that need approval to move forward to resume processing until mailed (completed).

## User Stories

As a printing partner:

1. I need to be able to login securely.  
2. I need to see a list of my jobs.  
3. I should not see any other printers' jobs.  
4. I need to see the status of each job.  
5. I need to see other attributes of the job (Mail Class, Paper Type, Envelope, etc).  
6. I need to be able to resume jobs individually.  
7. I need to be able to resume jobs in bulk.  
8. I need to be able to sort jobs.  
9. I need to be able to filter jobs.  
10. I need to be able to export jobs to a spreadsheet.  
11. I would like an API to be able to do all this programmatically.

As C2M admin:

12. I should be able to login securely.  
13. I should be able to see jobs for all printers.  
14. I should be able to filter jobs.


## User Management Details

Provide for user authentication and authorization. We will have one group, C2M_Admins.

C2M_Admins can create other users, and either add them to one or more of their partner company groups, using the partner company nickname.

The three groups will be:

+ <partner_company_prefix>_owner
+ <partner_company_prefix>_managers
+ <partner_company_prefix>_team_members

We permit only one user to be added to *_owner groups. For now, we will not implement any special requirements that apply only to owners. It is merely a placeholder for the future.

Members of the _managers can manage their _team_members.

For example:

The Partner Printing Company: Prints 'r Us, Inc.
Partner Company Prefix: prints_r_us

+ prints_r_us_owner
+ prints_r_us_managers
+ prints_r_us_team_members

C2M_Admins can define additional groups to represent for each printing partner company we have. We prefix each printing partner group as <lower_company_name>_team_members.

Admins will be able to create users, and add them to groups to which they belong (e.g., "JSmith@acme.com is to be added to the acme_team_members group"). If a user is also designated as a Manager at the printing partner, they should also be added to the printing partners "managers" group, designated as <lower_company_name>_managers.

We expect each printing partner to identify at least one Manage for their company, and they will be able to, through the application, request the creation of users within their company.

A C2M support team member, acting as an Admin, will be responsivble for establishing the partner, as well as their owner (the first Manager and team member as well).
