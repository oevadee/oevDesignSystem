// Jest has no home screen. Keeps the name of the icon, so that a test can check a switch.
let current: string | null = null;
export const supportsAlternateIcons = true;
export const getAppIconName = () => current;
export const setAlternateAppIcon = jest.fn(async (name: string | null) => {
  current = name;
  return name;
});
