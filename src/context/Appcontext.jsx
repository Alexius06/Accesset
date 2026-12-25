
import { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "../supabaseClient";

const AppContext = createContext();

export function AppProvider({ children }) {
  const [session, setSession] = useState(null);
  const [assets, setAssets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [fetched, setFetched] = useState(false);


  // Load session
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  // Fetch assets
  async function fetchAssets() {
    if (!session) return;

    const { data, error } = await supabase.from("assets").select(`*,categories (id,name)`).order("created_at", { ascending: false });

    // console.log(`data:${data}`)
    if (!error) setAssets(data);
  }

  // Fetch categories
  async function fetchCategories() {
    if (!session) return;
    const { data, error } = await supabase.from("categories").select("*");
    console.log(`data:${data}`)
    if (!error) setCategories(data);
  }

  //Fetch buildings
  async function fetchBuildings() {
    if (!session) return;
    const { data, error } = await supabase.from("buildings").select("*");
    console.log(`data:${data}`)
    if (!error) setBuildings(data);
  }

  //Fetch rooms
  async function fetchRooms() {
    if (!session) return;

    const { data, error } = await supabase
      .from("rooms")
      .select(`
            *,
            buildings (id, name, address),
            manager:departments_manager_id_fkey!inner (id, first_name, last_name, role)
        `)
      .eq("manager.role", "manager"); // <- this works because of !inner join

    if (error) {
      console.error("Error fetching rooms:", error);
    } else {
      console.log("Fetched rooms:", data);
      setRooms(data); // assuming you have useState: const [rooms, setRooms] = useState([]);
    }
  }


  //Fetch employees
  async function fetchEmployees() {
    if (!session) return;
    const { data, error } = await supabase.from("employees").select("*");
    console.log(`data:${data}`)
    if (!error) setEmployees(data);
  }






  if (session && !fetched) {
    if (assets.length === 0) fetchAssets();
    if (categories.length === 0) fetchCategories();
    if (buildings.length === 0) fetchBuildings();
    if (rooms.length === 0) fetchRooms();
    if (employees.length === 0) fetchEmployees();
    setFetched(true);
  }


  return (
    <AppContext.Provider value={{ session, setSession, assets, setAssets, fetchAssets, categories, setCategories, fetchCategories, buildings, setBuildings, fetchBuildings, rooms, setRooms, fetchRooms, employees, setEmployees, fetchEmployees }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  return useContext(AppContext);
}
