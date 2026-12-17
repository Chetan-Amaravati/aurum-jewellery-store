import { Component } from 'react'

export default class AppErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Aurum application error', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen grid place-items-center bg-ivory p-6">
          <section role="alert" className="max-w-lg rounded-2xl border border-red-200 bg-white p-8 text-center">
            <h1 className="font-display text-3xl text-maroon">Something went wrong</h1>
            <p className="mt-3 text-neutral-600">Please refresh the page or return to the store.</p>
            <a className="inline-block mt-5 rounded-lg bg-maroon px-5 py-2.5 text-sm font-semibold text-ivory" href="/">
              Return home
            </a>
          </section>
        </main>
      )
    }
    return this.props.children
  }
}
