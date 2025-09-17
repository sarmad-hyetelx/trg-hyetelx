export const getDirtyFields = (initialValues, currentValues) => {
  const dirtyFields = {};

  Object.keys(currentValues).forEach(key => {
    const current = currentValues[key];
    const initial = initialValues[key];

    const isDate = val => val && typeof val === 'object' && typeof val.isValid === 'function';

    const normalize = val => isDate(val) ? val.toISOString() : val;

    if (normalize(current) !== normalize(initial)) {
      dirtyFields[key] = current;
    }
  });

  return dirtyFields;
};
