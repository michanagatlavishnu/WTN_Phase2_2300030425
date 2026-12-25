import { Component } from 'react';

class ClassLifecycle extends Component {
  constructor(props) {
    super(props);

    this.state = {
      count: 0
    };
  }

  componentDidMount() {
    console.log('Class: componentDidMount executed');
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevState.count !== this.state.count) {
      console.log(
        'Class: componentDidUpdate executed',
        this.state.count
      );
    }
  }

  componentWillUnmount() {
    console.log('Class: componentWillUnmount executed');
  }

  render() {
    return (
      <div className="lifecycle-content">
        <h3>Class Component Lifecycle</h3>

        <h1 className="count">{this.state.count}</h1>

        <button
          onClick={() =>
            this.setState(prev => ({
              count: prev.count + 1
            }))
          }
        >
          Update Component
        </button>

        <p>Open browser console to view lifecycle logs.</p>
      </div>
    );
  }
}

export default ClassLifecycle;