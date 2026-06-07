export const MOCK_DATA = {
  stage1: {
    faasFunction: [
      { id: 1, name: 'getPTOBalance', inputs: ['userId'], outputs: 'object', description: 'Returns remaining and total PTO days for an employee' },
      { id: 2, name: 'getManagerTeam', inputs: ['managerId'], outputs: 'array', description: 'Returns list of direct reports for a manager' },
      { id: 3, name: 'getAllowedPTOTypes', inputs: ['location'], outputs: 'array', description: 'Returns PTO types available in employee location' },
      { id: 4, name: 'validatePTORequest', inputs: ['requestData'], outputs: 'object', description: 'Validates request against rules and balance' },
    ],
    rulesEngine: [
      { id: 1, name: 'validatePTORequest', description: 'Enforces location-specific rules and max days' },
      { id: 2, name: 'getAllowedPTOTypes', description: 'Location-based PTO type filtering' },
    ],
    dataExtensions: [
      { id: 1, name: 'PTORequest', fields: ['id', 'employeeId', 'dateRange', 'ptoType', 'days', 'status'], description: 'Core PTO request data model' },
    ],
    workflows: [
      { id: 1, name: 'PTOApprovalProcess', trigger: 'Form submission', description: 'Routes request through manager approval' },
    ],
  },
  stage2: {
    prompt: `I have a Global PTO Request app with three audiences:

EMPLOYEE VIEW:
- Shows personal PTO balance from getFPTOBalance function
- Form to submit request: date range, type (filtered by location rules), comments
- Request type dropdown changes based on locationCode field from employee identity
- Shows history of their past requests
- Can only submit if remaining balance > requested days (validate with rule)
- On submit, triggers workflow to notify manager

MANAGER VIEW:
- Shows team's pending PTO requests from getManagerTeam function
- Can filter by status or team member
- Can approve/deny each request with comments
- Approval workflow triggers completion

ADMIN/HR VIEW:
- Shows all company PTO requests
- Filterable by location, status, approval state
- Compliance reporting section (summary by location and accrual period)
- View-only, no actions

All three audiences access the same app. Use the design system. 
The UI should be 90% view with minimal actions (submit, approve/deny, that's it).`
  },
  stage3: {
    roles: [
      {
        name: 'employee',
        visibility: "if(currentUser.role === 'employee')",
        sections: [
          {
            title: 'Your PTO Balance',
            component: 'card',
            children: [
              { type: 'badge', id: 'ptoBalance', label: 'Remaining Days', dataSource: 'FaaS.getPTOBalance', dataFormat: '{{remaining}} of {{total}} days' },
            ],
          },
          {
            title: 'Request PTO',
            component: 'card',
            children: [
              {
                type: 'form',
                id: 'ptoRequestForm',
                fields: [
                  { type: 'input', name: 'dateRange', label: 'Date Range', dataBinding: 'PTORequest.dateRange', required: true },
                  { type: 'select', name: 'ptoType', label: 'Type', dataSource: 'FaaS.getAllowedPTOTypes', filterBy: 'employee.location', rulesEngine: 'validatePTORequest', required: true },
                  { type: 'textarea', name: 'comments', label: 'Comments', required: false },
                ],
                onSubmit: 'Workflows.execute("PTOApprovalProcess")',
                validationRules: ['validatePTORequest'],
              },
            ],
          },
        ],
      },
      {
        name: 'manager',
        visibility: "if(currentUser.role === 'manager')",
        sections: [
          {
            title: 'Team PTO Requests',
            component: 'card',
            children: [
              {
                type: 'table',
                id: 'managerTeamTable',
                dataSource: 'FaaS.getManagerTeam',
                columns: ['employeeName', 'dateRange', 'days', 'type', 'status'],
                actions: [
                  { label: 'Approve', onclick: "Workflows.execute('ApproveRequest')", variant: 'success' },
                  { label: 'Deny', onclick: "Workflows.execute('DenyRequest')", variant: 'danger' },
                ],
              },
            ],
          },
        ],
      },
      {
        name: 'admin',
        visibility: "if(currentUser.role === 'admin')",
        sections: [
          {
            title: 'All PTO Requests',
            component: 'card',
            children: [
              { type: 'table', id: 'adminAllTable', dataSource: 'ExtensionTable.query("PTORequest")', columns: ['employeeName', 'location', 'dateRange', 'status'], viewOnly: true },
            ],
          },
          {
            title: 'Compliance Summary',
            component: 'card',
            children: [
              {
                type: 'grid',
                id: 'complianceSummary',
                dataSource: 'FaaS.getComplianceReport',
                items: [
                  { label: 'Total Requests', value: 'summary.total' },
                  { label: 'Approved', value: 'summary.approved' },
                  { label: 'Pending', value: 'summary.pending' },
                ],
              },
            ],
          },
        ],
      },
    ],
    dataBindings: [
      { component: 'ptoBalance', faasFunction: 'getPTOBalance', inputs: ['userId'], outputs: '{ remaining: "number", total: "number" }', refresh: 'onPageLoad, afterFormSubmit' },
      { component: 'ptoTypeDropdown', faasFunction: 'getAllowedPTOTypes', inputs: ['location'], outputs: 'array<string>', refresh: 'currentUser.location' },
      { component: 'managerTeamTable', faasFunction: 'getManagerTeam', inputs: ['managerId'], outputs: 'array<object>', refresh: 'onPageLoad, afterApproval' },
    ],
    validationRules: [
      { name: 'validatePTORequest', appliesTo: 'ptoRequestForm', checks: ['Check: remaining balance >= requested days', 'Check: PTO type allowed in location', 'Check: date range in future'], onFailure: 'Show error message, disable submit' },
    ],
    workflowIntegrations: [
      { trigger: 'ptoRequestForm.submit', workflow: 'PTOApprovalProcess', inputs: ['requestData', 'employeeId', 'managerId'], outputs: 'status change, notification' },
      { trigger: 'approveButton.click', workflow: 'ApproveRequest', inputs: ['requestId', 'approverId'], outputs: 'status change, employee notification' },
    ],
  },
  stage4: {
    mappings: [
      { component: 'ptoBalance', primitive: 'FaaS.getPTOBalance', connection: 'Data Source', status: 'Mapped' },
      { component: 'ptoTypeDropdown', primitive: 'FaaS.getAllowedPTOTypes', connection: 'Data Source', status: 'Mapped' },
      { component: 'ptoRequestForm', primitive: 'Rules.validatePTORequest', connection: 'Validation', status: 'Mapped' },
      { component: 'ptoRequestForm (submit)', primitive: 'Workflows.PTOApprovalProcess', connection: 'Trigger Action', status: 'Mapped' },
      { component: 'managerTeamTable', primitive: 'FaaS.getManagerTeam', connection: 'Data Source', status: 'Mapped' },
      { component: 'adminAllTable', primitive: 'Extensions.PTORequest', connection: 'Data Source', status: 'Mapped' },
    ]
  },
  stage5: {
    defaultColors: { primary: '#0063B1', success: '#2DA44E', warning: '#D29922', error: '#D1242F' },
    defaultLabels: { ptoBalance: 'Your PTO Balance', ptoType: 'Type of Leave', submitButton: 'Request Time Off' },
    defaultSpacing: 'default'
  },
  stage6: {
    testingResults: { rolesCovered: ['employee', 'manager', 'admin'], testsCasesPassed: 12, testCasesFailed: 0, deploymentVersion: '26.06.06.01', featureToggleEnabled: false },
    generatedCode: {
      html: '<div class="pto-app">...</div>',
      css: '.pto-app { ... }',
      javascript: 'function initPTOApp() { ... }',
      manifest: '{ "name": "Global PTO", "version": "1.0.0" }'
    }
  }
};