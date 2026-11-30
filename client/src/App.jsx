function App() {
  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">

      <div className="max-w-lg w-full bg-white rounded-2xl shadow-xl p-10 text-center">

        <div className="w-16 h-16 bg-blue-600 rounded-2xl mx-auto mb-6 flex items-center justify-center">
          <span className="text-white text-2xl font-bold">B</span>
        </div>

        <h1 className="text-3xl font-bold text-slate-900 mb-3">
          Billy Full Stack
        </h1>

        <p className="text-slate-500 mb-6">
          Your React frontend and Express backend are ready.
        </p>

        <div className="bg-green-50 text-green-700 rounded-lg p-4 font-medium">
          Tailwind CSS is working!
        </div>

        <button className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors">
          Get Started
        </button>

      </div>

    </div>
  );
}

export default App;