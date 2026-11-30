import { Component } from 'react'

// Catches errors thrown while rendering the 3D scene and shows a fallback
// instead of a blank page. (React only supports this as a class component.)
export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error) {
    console.error('Scene error:', error)
  }

  render() {
    return this.state.error ? this.props.fallback : this.props.children
  }
}
