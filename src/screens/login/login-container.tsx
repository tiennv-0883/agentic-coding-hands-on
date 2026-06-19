import React from 'react';
import { LoginScreen } from './login-screen';
import { useLogin } from './use-login';

/**
 * Connected Login screen: feeds the presentational <LoginScreen/> with live
 * auth + i18n state. This is the component the navigator renders.
 */
export function LoginContainer(): React.JSX.Element {
  return <LoginScreen {...useLogin()} />;
}
