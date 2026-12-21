import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import { ThemeProvider } from "./components/ThemeProvider";
import Home from "./pages/Home";
import ExamSelect from "./pages/ExamSelect";
import CounsellingForm from "./pages/CounsellingForm";
import Results from "./pages/Results";

function App() {
  return (
    <ThemeProvider>
      <div className="App">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/exams" element={<ExamSelect />} />
            <Route path="/counselling/:exam" element={<CounsellingForm />} />
            <Route path="/results" element={<Results />} />
          </Routes>
        </BrowserRouter>
        <Toaster position="top-right" richColors />
      </div>
    </ThemeProvider>
  );
}

export default App;
