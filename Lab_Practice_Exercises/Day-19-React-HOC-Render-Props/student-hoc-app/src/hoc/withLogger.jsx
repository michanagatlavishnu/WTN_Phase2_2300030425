import { useEffect } from 'react';

function withLogger(WrappedComponent) {
  const componentName =
    WrappedComponent.displayName || WrappedComponent.name;

  function LoggedComponent(props) {
    useEffect(() => {
      console.log(`${componentName} mounted successfully`);

      return () => {
        console.log(`${componentName} unmounted`);
      };
    }, []);

    return <WrappedComponent {...props} />;
  }

  LoggedComponent.displayName = `withLogger(${componentName})`;

  return LoggedComponent;
}

export default withLogger;