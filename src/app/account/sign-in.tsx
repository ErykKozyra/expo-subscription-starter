// Required lazily: the auth module only loads while features.auth is on.
export default function SignInRoute() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy require: the module's code must not run while its flag is off
  const { SignInScreen } = require('@/modules/auth/SignInScreen') as typeof import('@/modules/auth/SignInScreen');
  return <SignInScreen />;
}
