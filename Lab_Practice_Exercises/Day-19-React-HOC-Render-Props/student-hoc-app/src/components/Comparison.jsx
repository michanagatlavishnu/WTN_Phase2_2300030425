function Comparison() {
  return (
    <section className="card comparison">
      <h2>Component Comparison</h2>

      <table>
        <thead>
          <tr>
            <th>Feature</th>
            <th>Normal Component</th>
            <th>HOC</th>
            <th>Render Props</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>Purpose</td>
            <td>Display UI</td>
            <td>Enhance components</td>
            <td>Share logic</td>
          </tr>

          <tr>
            <td>Reusability</td>
            <td>Reusable UI</td>
            <td>Reusable behavior</td>
            <td>Reusable state and logic</td>
          </tr>

          <tr>
            <td>Implementation</td>
            <td>Function or class</td>
            <td>Component wrapper</td>
            <td>Function prop</td>
          </tr>

          <tr>
            <td>Example</td>
            <td>StudentList</td>
            <td>withLogger</td>
            <td>Counter</td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}

export default Comparison;