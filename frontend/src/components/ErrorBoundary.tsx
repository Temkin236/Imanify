import { Component, type ReactNode } from 'react';

interface Props {
  /** A new value clears the error, for example after moving to another screen. */
  resetKey: string;
  fallback: ReactNode;
  children: ReactNode;
}

export class ErrorBoundary extends Component<Props, { failedAt: string | null }> {
  state = { failedAt: null as string | null };

  static getDerivedStateFromError() {
    return { failedAt: '' };
  }

  static getDerivedStateFromProps(props: Props, state: { failedAt: string | null }) {
    if (state.failedAt === '') return { failedAt: props.resetKey };
    return state.failedAt !== null && state.failedAt !== props.resetKey ? { failedAt: null } : null;
  }

  componentDidCatch(error: unknown) {
    console.error('[Imanify] Screen failed:', error);
  }

  render() {
    return this.state.failedAt === null ? this.props.children : this.props.fallback;
  }
}
