import { BrowserRouter, Route, Routes } from "react-router-dom";
import { useEffect } from "react";
import ForgetPassword from "./components/authentication/ForgetPassword";
import UserLogin from "./components/authentication/UserLogin";
import { Toaster } from "react-hot-toast";
import { AuthMiddleware } from "./components/authentication/AuthMiddleware";
import { IsAuthenticated } from "./components/authentication/IsAuthenticated";
import AccountSetting from "./components/pages/profile/AccountSetting";
import UserProfile from "./components/pages/profile/UserProfile";
import Dashboard from "./components/pages/dashboards/Dashboard";
import CreateAddon from "./components/pages/projects/CreateAddon";
import CreateProject from "./components/pages/projects/CreateProject";
import ProjectDetails from "./components/pages/projects/ProjectDetails";
import EditProject from "./components/pages/projects/EditProject";
import CreateTheme from "./components/pages/theme/CreateTheme";
import AddBank from "./components/pages/payments/banks/AddBank";
import EditBank from "./components/pages/payments/banks/EditBank";
import BankStatement from "./components/pages/payments/banks/BankStatement";
import AddonDetails from "./components/pages/projects/AddonDetails";
import EditAddon from "./components/pages/projects/EditAddon";
import ProjectCredentails from "./components/pages/projects/ProjectCredentails";
import EditCredentails from "./components/pages/projects/EditCredentails";
import CreateStaff from "./components/pages/staff/CreateStaff";
import StaffDetails from "./components/pages/staff/StaffDetails";
import EditStaff from "./components/pages/staff/EditStaff";
import AddSalary from "./components/pages/staff/salary/AddSalary";
import CurrentDues from "./components/pages/staff/salary/CurrentDues";

import SalaryPaymentDetails from "./components/pages/staff/salary/SalaryPaymentDetails";
import HourAttended from "./components/pages/staff/login/HourAttended";
import Attendences from "./components/pages/staff/login/Attendences";
import LoginDetails from "./components/pages/staff/login/LoginDetails";
import AddonDues from "./components/pages/payments/AddonDues";
import ProjectsDues from "./components/pages/payments/ProjectsDues";
import ReceivePayment from "./components/pages/payments/ReceivePayment";
import PaySalary from "./components/pages/payments/salary/PaySalary";
import PayExpenses from "./components/pages/payments/expenses/PayExpenses";
import PaymentDetails from "./components/pages/payments/PaymentDetails";
import PayoutDetails from "./components/pages/payments/PayoutDetails";
import CreateExpense from "./components/pages/master/CreateExpense";
import CreateTask from "./components/pages/tasks/CreateTask";
import TaskinProgress from "./components/pages/tasks/TaskinProgress";
import CompletedTask from "./components/pages/tasks/CompletedTask";
import { ConfirmDialog } from "primereact/confirmdialog";
import EditTask from "./components/pages/tasks/EditTask";
import NewLeaves from "./components/pages/staff/leaves/NewLeaves";
import LeavesHistory from "./components/pages/staff/leaves/LeavesHistory";
import PaymentDashboard from "./components/pages/dashboards/PaymentDashboard";
import StaffDashboard from "./components/pages/dashboards/StaffDashboard";
import KycDetailed from "./components/pages/staff/kyc/KycDetailed";
import StaffKyc from "./components/pages/staff/kyc/StaffKyc";
import StaffPermissions from "./components/pages/staff/StaffPermissions";
import CashflowStatistics from "./components/pages/reports/CashflowStatistics";
import IncomeExpenseStatement from "./components/pages/reports/IncomeExpenseStatement";
import BalanceSheet from "./components/pages/reports/BalanceSheet";
import ProjectProfitability from "./components/pages/reports/ProjectProfitability";
import PayrollAnalytics from "./components/pages/reports/PayrollAnalytics";
import HostingDetails from "./components/pages/hostings/HostingDetails";
import DomainDetails from "./components/pages/hostings/DomainDetails";

function App() {
  // Clear localStorage when user closes browser without signing out
  // useEffect(() => {
  //   const handleBeforeUnload = () => {
  //     // Clear localStorage when user closes the browser
  //     localStorage.removeItem("userData");
  //   };

  //   window.addEventListener("beforeunload", handleBeforeUnload);

  //   return () => {
  //     window.removeEventListener("beforeunload", handleBeforeUnload);
  //   };
  // }, []);
  return (
    <BrowserRouter>
      <ConfirmDialog />
      <Routes>
        <Route element={<IsAuthenticated />}>
          <Route path="/" element={<UserLogin />} />
          <Route path="/forget-password" element={<ForgetPassword />} />
        </Route>

        <Route
          path="/user/dashboard"
          element={
            <AuthMiddleware>
              <Dashboard />
            </AuthMiddleware>
          }
        />

        <Route
          path="/user/payment-dashboard"
          element={
            <AuthMiddleware>
              <PaymentDashboard />
            </AuthMiddleware>
          }
        />

        <Route
          path="/user/staff-dashboard"
          element={
            <AuthMiddleware>
              <StaffDashboard />
            </AuthMiddleware>
          }
        />

        <Route
          path="/user/account-settings"
          element={
            <AuthMiddleware>
              <AccountSetting />
            </AuthMiddleware>
          }
        />
        <Route
          path="/user/my-profile"
          element={
            <AuthMiddleware>
              <UserProfile />
            </AuthMiddleware>
          }
        />

        <Route path="/master/create-expense" element={<CreateExpense />} />

        {/* // project related routes will be added here in future */}
        <Route
          path="/user/projects/create-project"
          element={
            <AuthMiddleware>
              <CreateProject />
            </AuthMiddleware>
          }
        />
        <Route
          path="/user/projects/project-details"
          element={
            <AuthMiddleware>
              <ProjectDetails />
            </AuthMiddleware>
          }
        />
        <Route
          path="user/projects/edit-details/:proid"
          element={
            <AuthMiddleware>
              <EditProject />
            </AuthMiddleware>
          }
        />

        <Route
          path="/user/projects/themes"
          element={
            <AuthMiddleware>
              <CreateTheme />
            </AuthMiddleware>
          }
        />

        {/* addon related routes will be added here in future */}

        <Route
          path="/user/projects/create-addon"
          element={
            <AuthMiddleware>
              <CreateAddon />
            </AuthMiddleware>
          }
        />

        <Route
          path="/user/projects/addon-details"
          element={
            <AuthMiddleware>
              <AddonDetails />
            </AuthMiddleware>
          }
        />

        <Route
          path="/user/projects/edit-addon/:addonid"
          element={
            <AuthMiddleware>
              <EditAddon />
            </AuthMiddleware>
          }
        />

        {/* // project credentials related routes will be added here in future */}

        <Route
          path="/user/projects/project-credentials"
          element={
            <AuthMiddleware>
              <ProjectCredentails />
            </AuthMiddleware>
          }
        />

        <Route
          path="/user/projects/edit-credentials/:id"
          element={
            <AuthMiddleware>
              <EditCredentails />
            </AuthMiddleware>
          }
        />

        {/* // Hosting and Domain routes */}
        <Route
          path="/hostings/hosting-details"
          element={
            <AuthMiddleware>
              <HostingDetails />
            </AuthMiddleware>
          }
        />
        <Route
          path="/user/projects/hosting-details"
          element={
            <AuthMiddleware>
              <HostingDetails />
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
          path="/user/projects/domain-details"
          element={
            <AuthMiddleware>
              <DomainDetails />
            </AuthMiddleware>
          }
        />

        {/* // banks relate routes will be added here in future */}
        <Route
          path="/banks/add-bank"
          element={
            <AuthMiddleware>
              <AddBank />
            </AuthMiddleware>
          }
        />
        <Route path="/banks/edit-bank/:bankid" element={<EditBank />} />

        <Route
          path="/banks/bank-statements/:bankid"
          element={<BankStatement />}
        />

        {/* // staff related routes will be added here in future */}

        <Route
          path="/staff/create-staff"
          element={
            <AuthMiddleware>
              <CreateStaff />
            </AuthMiddleware>
          }
        />
        <Route
          path="/staff/staff-details"
          element={
            <AuthMiddleware>
              <StaffDetails />
            </AuthMiddleware>
          }
        />

        <Route
          path="/staff/permissions"
          element={
            <AuthMiddleware>
              <StaffPermissions />
            </AuthMiddleware>
          }
        />

        <Route
          path="/staff/edit-staff/:id"
          element={
            <AuthMiddleware>
              <EditStaff />
            </AuthMiddleware>
          }
        />

        <Route
          path="/staff/staff-kycs"
          element={
            <AuthMiddleware>
              <StaffKyc />
            </AuthMiddleware>
          }
        />

        <Route
          path="/staff/kyc-detailed/:id"
          element={
            <AuthMiddleware>
              <KycDetailed />
            </AuthMiddleware>
          }
        />

        <Route
          path="/staff/add-salary"
          element={
            <AuthMiddleware>
              <AddSalary />
            </AuthMiddleware>
          }
        />

        <Route
          path="/staff/current-dues"
          element={
            <AuthMiddleware>
              <CurrentDues />
            </AuthMiddleware>
          }
        />

        <Route
          path="/staff/salary-payment-details"
          element={
            <AuthMiddleware>
              <SalaryPaymentDetails />
            </AuthMiddleware>
          }
        />

        {/* //staff login details related routes will be added here in future */}
        <Route
          path="/staff/login-details"
          element={
            <AuthMiddleware>
              <LoginDetails />
            </AuthMiddleware>
          }
        />

        <Route
          path="/staff/attendance"
          element={
            <AuthMiddleware>
              <Attendences />
            </AuthMiddleware>
          }
        />

        <Route
          path="/staff/hours-attended"
          element={
            <AuthMiddleware>
              <HourAttended />
            </AuthMiddleware>
          }
        />

        {/* payment relaed routes */}

        <Route
          path="/payment/project-dues"
          element={
            <AuthMiddleware>
              <ProjectsDues />
            </AuthMiddleware>
          }
        />

        <Route
          path="/payment/addon-dues"
          element={
            <AuthMiddleware>
              <AddonDues />
            </AuthMiddleware>
          }
        />

        <Route
          path="/payment/receive-payment/:id/:type"
          element={
            <AuthMiddleware>
              <ReceivePayment />
            </AuthMiddleware>
          }
        />

        <Route
          path="/payment/pay-salary"
          element={
            <AuthMiddleware>
              <PaySalary />
            </AuthMiddleware>
          }
        />

        <Route
          path="/payment/pay-expences"
          element={
            <AuthMiddleware>
              <PayExpenses />
            </AuthMiddleware>
          }
        />

        <Route
          path="/payment/receive-payment-details"
          element={
            <AuthMiddleware>
              <PaymentDetails />
            </AuthMiddleware>
          }
        />

        <Route
          path="/payment/made-payout-details"
          element={
            <AuthMiddleware>
              <PayoutDetails />
            </AuthMiddleware>
          }
        />

        {/* //task related routes */}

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
              <EditTask />
            </AuthMiddleware>
          }
        />

        <Route
          path="/task/task-in-progress"
          element={
            <AuthMiddleware>
              <TaskinProgress />
            </AuthMiddleware>
          }
        />

        <Route
          path="/task/completed-task"
          element={
            <AuthMiddleware>
              <CompletedTask />
            </AuthMiddleware>
          }
        />

        {/* //Leaves related routes */}

        <Route
          path="/staff/new-leave-request"
          element={
            <AuthMiddleware>
              <NewLeaves />
            </AuthMiddleware>
          }
        />

        <Route
          path="/staff/leaves-request"
          element={
            <AuthMiddleware>
              <LeavesHistory />
            </AuthMiddleware>
          }
        />

        {/* Business Reports Routes */}
        <Route
          path="/reports/cashflow-statistics"
          element={
            <AuthMiddleware>
              <CashflowStatistics />
            </AuthMiddleware>
          }
        />
        <Route
          path="/reports/income-expense-statement"
          element={
            <AuthMiddleware>
              <IncomeExpenseStatement />
            </AuthMiddleware>
          }
        />
        <Route
          path="/reports/balance-sheet"
          element={
            <AuthMiddleware>
              <BalanceSheet />
            </AuthMiddleware>
          }
        />
        <Route
          path="/reports/project-profitability"
          element={
            <AuthMiddleware>
              <ProjectProfitability />
            </AuthMiddleware>
          }
        />
        <Route
          path="/reports/payroll-analytics"
          element={
            <AuthMiddleware>
              <PayrollAnalytics />
            </AuthMiddleware>
          }
        />

        {/* <Route path="*" element={<h1>Route not Found 404</h1>} /> */}
      </Routes>

      <Toaster position="top-center" reverseOrder={false} />
    </BrowserRouter>
  );
}

export default App;
