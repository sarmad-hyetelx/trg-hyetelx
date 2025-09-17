export const formatRoleName = (role) => {
  const roleMap = {
    ceo: 'CEO',
    fronter: 'Fronter',
    saleManager: 'Sales Manager',
    closer: 'Closer',
    saleDirector: 'Sales Director',
    qaExecutive: 'QA Executive',
    qaManager: 'QA Manager',
    qaDirector: 'QA Director',
    cstExecutive: 'CST Executive',
    cstManager: 'CST Manager',
    cstDirector: 'CST Director',
    hr: 'HR',
    operationsManager: 'Operations Manager',
    coordinationManager: 'Coordination Manager',
  };

  return roleMap[role] || role;
};

export const formatDeartmentName = (department) => {
  const roleMap = {
    saleDepartment: 'Sale Department',
    qaDepartment: 'Qa Department',
    cstDepartment: 'Cst Department',
    management: 'Management',
  };

  return roleMap[department] || department;
};