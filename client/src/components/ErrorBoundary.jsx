import { Component } from 'react';
import { CrashPage } from './CrashPage.jsx';

const LOG_LABEL = 'ErrorBoundary caught a render error';

export class ErrorBoundary extends Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error(LOG_LABEL, error, errorInfo.componentStack);
  }

  componentDidUpdate(previousProps) {
    const resetKeyChanged = previousProps.resetKey !== this.props.resetKey;
    if (this.state.hasError && resetKeyChanged) {
      this.clearError();
    }
  }

  clearError = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <CrashPage wayOut={this.props.wayOut} onLeave={this.clearError} />
    );
  }
}
