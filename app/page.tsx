import EmployeeCrudVue from "./components/EmployeeCrudVue";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-6 text-slate-100">
      <div className="mx-auto w-full max-w-6xl">
        <EmployeeCrudVue />
      </div>
    </main>
  );
}
