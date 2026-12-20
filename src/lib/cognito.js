
import { Amplify } from "aws-amplify";

export const COGNITO_CONFIG = {
  userPoolId: "ap-south-1_MGFuMp08w",
  userPoolClientId: "4t6k5ij98gbr77b66oo24kp1ao",
  domain: "ap-south-1mgfump08w.auth.ap-south-1.amazoncognito.com",
  scopes: ["openid", "email", "phone"],
  redirectSignIn: "http://localhost:5173",
  redirectSignOut: "http://localhost:5173",
};

export const COGNITO_LOGOUT_URL =
  `https://${COGNITO_CONFIG.domain}/logout` +
  `?client_id=${encodeURIComponent(COGNITO_CONFIG.userPoolClientId)}` +
  `&logout_uri=${encodeURIComponent(COGNITO_CONFIG.redirectSignOut)}`;

Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: COGNITO_CONFIG.userPoolId,
      userPoolClientId: COGNITO_CONFIG.userPoolClientId,
      loginWith: {
        oauth: {
          domain: COGNITO_CONFIG.domain,
          scopes: COGNITO_CONFIG.scopes,
          redirectSignIn: [COGNITO_CONFIG.redirectSignIn],
          redirectSignOut: [COGNITO_CONFIG.redirectSignOut],
          responseType: "code",
        },
      },
    },
  },
});
