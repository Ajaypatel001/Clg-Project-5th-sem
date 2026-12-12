
import React from "react";
import { Routes, Route } from "react-router-dom";

//import PnRFooter from "../components/PnR/PnRFooter";
import PnRHome from "../components/p&r/PnRHome";
import PnRJobDetails from "../components/p&r/PnRJobDetails";
import PnRJobs from "../components/p&r/PnRJobs";
import PnRLeftSidebar from "../components/p&r/PnRLeftSidebar";
import PnRNavbar from "../components/p&r/PnRNavbar";
import PnRNotifications from "../components/p&r/PnRNotifications";
import PnRRightSidebar from "../components/p&r/PnRRightSidebar";
import PnRTrainings from "../components/p&r/PnRTrainings";
import PnRRegister from "../components/p&r/PnRRegister";
import PnRLogin from "../components/p&r/PnRLogin";
import PnRJobForm from "../components/p&r/PnRJobForm";
import PnRDashboard from "../components/p&r/PnRDashboard";
import PnRSuccess from "../components/p&r/PnRSuccess";

const PnRRoutes = () => {
  return (
    <>
      <Routes>
        <Route path="/p&rhome" element={<PnRHome />} />
        <Route path="/p&rnavbar" element={<PnRNavbar />} />
        <Route path="/p&rleftsidebar" element={<PnRLeftSidebar />} />
        <Route path="/p&rrightsidebar" element={<PnRRightSidebar />} />
        <Route path="/p&rnotification" element={<PnRNotifications />} />
        <Route path="/p&rjobdetails/:jobType/:jobId" element={<PnRJobDetails />} />
        <Route path="/p&rjobs" element={<PnRJobs />} />
        <Route path="/p&rtraining" element={<PnRTrainings />} />
        <Route path="/p&rregister" element={<PnRRegister />} />
        <Route path="/p&rlogin" element={<PnRLogin />} />
        <Route path="/p&rjobform" element={<PnRJobForm />} />
        <Route path="/p&rdashboard" element={<PnRDashboard />} />
        <Route path="/p&rsuccess" element={<PnRSuccess />} />
      </Routes>
    </>
  );
};

export default PnRRoutes;