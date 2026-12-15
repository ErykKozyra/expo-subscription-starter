// Required lazily: the auth module only loads while features.auth is on.
export default function DeletedRoute() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy require: the module's code must not run while its flag is off
  const { DeletedScreen } = require('@/modules/auth/DeletedScreen') as typeof import('@/modules/auth/DeletedScreen');
  return <DeletedScreen />;
}
