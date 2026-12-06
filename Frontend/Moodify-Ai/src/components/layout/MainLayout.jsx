import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

const MainLayout = ({ children }) => {

  console.log("MainLayout rendered");
  return (
    <div className="flex min-h-screen w-full bg-zinc-950">

      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <main className="flex-1 p-8 text-white">
          {children}
        </main>
      </div>
      

    </div>
  );
};

export default MainLayout;
