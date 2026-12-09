const wait = (data, delay = 300) =>
  new Promise((resolve) => setTimeout(() => resolve(data), delay));

const activePolicy = {
  name: "Política de microcrédito general",
  version: "2026.11",
  ageMinimum: 18,
  minimumDelinquencyWaitDays: undefined,
  note: "Las demás reglas se configuran en el backend.",
};

export const policyService = {
  getActive: () => wait(activePolicy),
  createVersion: (payload) => {
    Object.assign(activePolicy, {
      ...payload,
      version: payload.version || "Nueva versión",
    });
    return wait({ ...activePolicy });
  },
};
