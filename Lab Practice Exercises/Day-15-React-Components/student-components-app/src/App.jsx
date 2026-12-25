import Header from './components/Header';
import Footer from './components/Footer';
import StudentList from './components/StudentList';
import './App.css';

function App() {
  return (
    <div className="app">
      <Header />
      <StudentList />
      <Footer />
    </div>
  );
}

export default App;