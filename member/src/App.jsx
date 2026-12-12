import { BrowserRouter, Route, Routes } from "react-router-dom";
import ForgetPassword from "./components/authentication/ForgetPassword";
import UserLogin from "./components/authentication/UserLogin";
import { Toaster } from "react-hot-toast";
import Dashboard from "./components/pages/Dashboard";
import { AuthMiddleware } from "./components/authentication/AuthMiddleware";
import { IsAuthenticated } from "./components/authentication/IsAuthenticated";
import ProfileDetails from "./components/pages/profile/ProfileDetails";
import Security from "./components/pages/profile/Security";
import MonthlyAttendence from "./components/pages/attendence/MonthlyAttendence";
import TodaysAttendence from "./components/pages/attendence/TodaysAttendence";
import WorkingHoursDetails from "./components/pages/attendence/WorkingHoursDetails";
import PayoutDetails from "./components/pages/payroll/PayoutDetails";
import SalaryDetails from "./components/pages/payroll/SalaryDetails";
import ApplyLeave from "./components/pages/worksection/ApplyLeave";
import LeaveDetails from "./components/pages/worksection/LeaveDetails";

import AttendenceDetails from "./components/pages/attendence/AttendenceDetails";
import { ConfirmDialog } from "primereact/confirmdialog";

import EditLeave from "./components/pages/worksection/EditLeave";
import KycUpdate from "./components/pages/profile/KycUpdate";
import TaskHistory from "./components/pages/tasks/TaskHistory";
import EditStaffTask from "./components/pages/tasks/EditStaffTask";
import NewTask from "./components/pages/tasks/NewTask";
import ProjectDetails from "./components/pages/projects/ProjectDetails";
import ProjectCredetails from "./components/pages/projects/ProjectCredetails";
import EditCredentails from "./components/pages/projects/EditCredentails";
import AddonDetails from "./components/pages/projects/AddonDetails";
import AddonData from "./components/pages/projects/AddonData";
import MyTargets from "./components/pages/targets/MyTargets";
import CreateTask from "./components/pages/tasks/CreateTask";
import CreatedTask from "./components/pages/tasks/CreatedTask";
import CreateProject from "./components/pages/projects/CreateProject";
import EditProject from "./components/pages/projects/EditProject";
import HostingDetails from "./components/pages/hostings/HostingDetails";
import DomainDetails from "./components/pages/hostings/DomainDetails";
import AllMembers from "./components/pages/members/AllMembers";
import MemberDetails from "./components/pages/members/MemberDetails";
import MyList from "./components/pages/members/MyList";
function App() {
  return (
    <BrowserRouter>
      <ConfirmDialog />
      <Routes>
        <Route element={<IsAuthenticated />}>
          <Route path="/" element={<UserLogin />} />
          <Route path="/forget-password" element={<ForgetPassword />} />
        </Route>

        <Route
          path="/staff/dashboard"
          element={
            <AuthMiddleware>
              <Dashboard />
            </AuthMiddleware>
          }
        />
        <Route
          path="/staff/profile-details"
          element={
            <AuthMiddleware>
              <ProfileDetails />
            </AuthMiddleware>
          }
        />
        <Route
          path="/staff/update-kyc"
          element={
            <AuthMiddleware>
              <KycUpdate />
            </AuthMiddleware>
          }
        />
        <Route
          path="/staff/security"
          element={
            <AuthMiddleware>
              <Security />
            </AuthMiddleware>
          }
        />

        <Route
          path="/target/my-targets"
          element={
            <AuthMiddleware>
              <MyTargets />
            </AuthMiddleware>
          }
        />

        <Route
          path="/attendence/attendence-details"
          element={
            <AuthMiddleware>
              <AttendenceDetails />
            </AuthMiddleware>
          }
        />

        <Route
          path="/attendence/monthly-attendence"
          element={
            <AuthMiddleware>
              <MonthlyAttendence />
            </AuthMiddleware>
          }
        />

        <Route
          path="/attendence/todays-attendence"
          element={
            <AuthMiddleware>
              <TodaysAttendence />
            </AuthMiddleware>
          }
        />

        <Route
          path="/attendence/working-hour-details"
          element={
            <AuthMiddleware>
              <WorkingHoursDetails />
            </AuthMiddleware>
          }
        />
        <Route
          path="/payroll/payment-details"
          element={
            <AuthMiddleware>
              <PayoutDetails />
            </AuthMiddleware>
          }
        />

        <Route
          path="/payroll/salary-details"
          element={
            <AuthMiddleware>
              <SalaryDetails />
            </AuthMiddleware>
          }
        />

        {/* //leaves routes */}

        <Route
          path="/leaves/apply-leaves"
          element={
            <AuthMiddleware>
              <ApplyLeave />
            </AuthMiddleware>
          }
        />

        <Route
          path="/leaves/leaves-requests"
          element={
            <AuthMiddleware>
              <LeaveDetails />
            </AuthMiddleware>
          }
        />

        <Route
          path="/leaves/edit-leaves/:id"
          element={
            <AuthMiddleware>
              <EditLeave />
            </AuthMiddleware>
          }
        />

        <Route
          path="/tasks/new-tasks"
          element={
            <AuthMiddleware>
              <NewTask />
            </AuthMiddleware>
          }
        />

        <Route
          path="/task/create-task"
          element={
            <AuthMiddleware>
              <CreateTask />
            </AuthMiddleware>
          }
        />

        <Route
          path="/task/edit-task/:id"
          element={
            <AuthMiddleware>
              <EditStaffTask />
            </AuthMiddleware>
          }
        />

        <Route
          path="/tasks/task-history"
          element={
            <AuthMiddleware>
              <TaskHistory />
            </AuthMiddleware>
          }
        />

        <Route
          path="/tasks/created-task"
          element={
            <AuthMiddleware>
              <CreatedTask />
            </AuthMiddleware>
          }
        />

        <Route
          path="/project/create-project"
          element={
            <AuthMiddleware>
              <CreateProject />
            </AuthMiddleware>
          }
        />

        <Route
          path="/project/edit-details/:proid"
          element={
            <AuthMiddleware>
              <EditProject />
            </AuthMiddleware>
          }
        />

        <Route
          path="/project/projects-details"
          element={
            <AuthMiddleware>
              <ProjectDetails />
            </AuthMiddleware>
          }
        />

        <Route
          path="/project/projects-credentials"
          element={
            <AuthMiddleware>
              <ProjectCredetails />
            </AuthMiddleware>
          }
        />

        <Route
          path="/staff/projects/edit-credentials/:id"
          element={
            <AuthMiddleware>
              <EditCredentails />
            </AuthMiddleware>
          }
        />

        <Route
          path="/project/addon-details"
          element={
            <AuthMiddleware>
              <AddonDetails />
            </AuthMiddleware>
          }
        />

        <Route
          path="/projects/addon-points/:id"
          element={
            <AuthMiddleware>
              <AddonData />
            </AuthMiddleware>
          }
        />

        {/* // Hosting and Domain routes */}
        <Route
          path="/project/hosting-details"
          element={
            <AuthMiddleware>
              <HostingDetails />
            </AuthMiddleware>
          }
        />
        <Route
          path="/hostings/hosting-details"
          element={
            <AuthMiddleware>
              <HostingDetails />
            </AuthMiddleware>
          }
        />
        <Route
          path="/project/domain-details"
          element={
            <AuthMiddleware>
              <DomainDetails />
            </AuthMiddleware>
          }
        />
        <Route
          path="/hostings/domain-details"
          element={
            <AuthMiddleware>
              <DomainDetails />
            </AuthMiddleware>
          }
        />

        <Route
          path="/members/all-members"
          element={
            <AuthMiddleware>
              <AllMembers />
            </AuthMiddleware>
          }
        />
        <Route
          path="/members/my-list"
          element={
            <AuthMiddleware>
              <MyList />
            </AuthMiddleware>
          }
        />
        <Route
          path="/members/member-details/:id"
          element={
            <AuthMiddleware>
              <MemberDetails />
            </AuthMiddleware>
          }
        />

        <Route path="*" element={<h1>404 Not Found</h1>} />
      </Routes>
      <Toaster position="top-center" reverseOrder={false} />
    </BrowserRouter>
  );
}

export default App;
