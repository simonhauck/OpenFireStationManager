// Swagger UI plugin, added to swagger-initializer.js by SwaggerUiConfiguration.
// "Authorize" opens the provider's login instead of a dialog asking for the cookie value, which a page
// cannot set. While signed in, the button logs out instead.
const ProviderLoginPlugin = () => {
  const session = fetch("/api/public/auth/me")
    .then((response) => response.json())
    .catch(() => ({ user: null }));

  const useUser = (React) => {
    const [user, setUser] = React.useState(null);
    React.useEffect(() => {
      session.then((state) => setUser(state.user));
    }, []);
    return user;
  };

  const login = () => {
    const returnTo = window.location.pathname + window.location.hash;
    window.location.assign("/api/public/auth/login?redirect=" + encodeURIComponent(returnTo));
  };

  // A form, because fetch cannot follow the redirect to the provider.
  const logout = () => {
    const form = document.createElement("form");
    form.method = "post";
    form.action =
      "/api/public/auth/logout?redirect=" + encodeURIComponent(window.location.pathname);
    document.body.appendChild(form);
    form.submit();
  };

  return {
    statePlugins: {
      auth: {
        wrapActions: {
          // The action that opens the dialog.
          showDefinitions: () => () => {
            login();
            return { type: "provider_login" };
          },
        },
      },
    },
    wrapComponents: {
      authorizeBtn: (Original, { React }) => (props) => {
        const user = useUser(React);
        if (!user) return React.createElement(Original, props);
        return React.createElement(
          "div",
          { className: "auth-wrapper" },
          React.createElement(
            "button",
            { type: "button", className: "btn authorize", onClick: logout },
            React.createElement("span", { style: { padding: 0 } }, "Log out " + user.username),
          ),
        );
      },
      authorizeOperationBtn: (Original, { React }) => (props) =>
        React.createElement(Original, { ...props, isAuthorized: useUser(React) !== null }),
    },
  };
};
