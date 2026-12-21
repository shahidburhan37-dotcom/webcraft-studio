import { Component, type ReactNode } from 'react';

interface State {
  hasError: boolean;
}

export default class WebGLBoundary extends Component<{ fallback?: ReactNode; children: ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}
