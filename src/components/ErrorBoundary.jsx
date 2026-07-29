// Auto-generated - ErrorBoundary.jsx
import React from 'react';
import { ShieldCheck } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="mx-auto max-w-2xl p-8 text-center">
        <div className="surface-card p-8">
          <ShieldCheck className="mx-auto mb-4 text-destructive" size={42} />
          <h2 className="text-2xl font-black">حدث خطأ غير متوقع</h2>
          <p className="mt-2 text-slate-600">لم تسقط المنصة بالكامل. يمكنك إعادة المحاولة أو العودة للرئيسية.</p>
          <div className="mt-6 flex justify-center gap-3">
            <button className="btn-secondary" onClick={() => this.setState({ failed: false })}>إعادة المحاولة</button>
            <button className="btn-primary" onClick={this.props.onHome}>العودة للرئيسية</button>
          </div>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
