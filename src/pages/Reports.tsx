import { useEffect, useState } from "react";
import ReportLayout from "../components/reports/ReportLayout"
import { useLocation } from "react-router-dom";


export default function Reports()  {

const location = useLocation();
const searchParams = new URLSearchParams(location.search);
const [title, setTitle] = useState<string>("");
const [baseURL, setBaseURL] = useState<string>(""); 

useEffect(() => {
    const t = searchParams.get("type");
    if (t === "activation-ledger") {
      setTitle("Activation Ledger");
      setBaseURL("GetActivationLedger");
    } else if (t === "master-rtr") {
      setTitle("Master RTR");
      setBaseURL("GetMasterRechargeReport");
    } else if (t === "boom-activation") {
      setTitle("Boom Activation");
      setBaseURL("GetBoomActivationReport");
    } else {
      setTitle("");
      setBaseURL("");
    }
     }, [location.search]);

  return <ReportLayout key={baseURL} title={title} baseURL={baseURL} />;
}

