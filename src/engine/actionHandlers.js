// STUB - Developer B replaces this file.
// Each handler receives the current data ({title, description, ...})
// and the action config, and returns the new data. Throw Error to fail.
export const actionHandlers = {
  uppercase: (data) => ({ ...data, title: data.title.toUpperCase() }),
  lowercase: (data) => ({ ...data, title: data.title.toLowerCase() }),
  addPrefix: (data, config) => {
    if (!config?.prefix) throw new Error('Add prefix needs prefix text. Enter the text to add.');
    return { ...data, title: `${config.prefix}${data.title}` };
  },
  addSuffix: (data, config) => {
    if (!config?.suffix) throw new Error('Add suffix needs suffix text. Enter the text to add.');
    return { ...data, title: `${data.title}${config.suffix}` };
  },
  createTask: (data) => ({
    ...data,
    task: { title: data.title, description: data.description ?? '', status: 'Created' },
  }),
};
