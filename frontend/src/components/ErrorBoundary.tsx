import { Component, type ReactNode } from 'react';
import { reportError } from '../lib/errorReports';

interface Props {
  /** A new value clears the error, for example after moving to another screen. */
  resetKey: string;
  /** Gets the id of the error report once there is one. */
  fallback: (errorId: string | null) => ReactNode;
  children: ReactNode;
}

interface State {
  failedAt: string | null;
  errorId: string | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { failedAt: null, errorId: null };

  static getDerivedStateFromError() {
    return { failedAt: '' };
  }

  static getDerivedStateFromProps(props: Props, state: State) {
    if (state.failedAt === '') return { failedAt: props.resetKey };
    return state.failedAt !== null && state.failedAt !== props.resetKey ? { failedAt: null, errorId: null } : null;
  }

  componentDidCatch(error: unknown) {
    console.error('[Imanify] Screen failed:', error);
    void reportError(error).then((errorId) => { if (errorId) this.setState({ errorId }); });
  }

  render() {
    return this.state.failedAt === null ? this.props.children : this.props.fallback(this.state.errorId);
  }
}
