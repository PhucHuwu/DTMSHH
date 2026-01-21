import { BrowserRouter, Routes, Route } from "react-router-dom";
import Homepage from "./pages/homepage";
import Module01 from "./pages/module1";
import Module2Root from "./pages/Module2Root";
import Module03 from "./pages/module3";
import Module04 from "./pages/module4";
import Module05 from "./pages/module5";
import Module06 from "./pages/module6";
import Module07 from "./pages/module7";
import Module08 from "./pages/module8";
import Module09 from "./pages/module9";
import Module10 from "./pages/module10";
import Module11 from "./pages/module11";
import Module12 from "./pages/module12";
import Module13 from "./pages/module13";
import GlobalLayout from "./components/layout/GlobalLayout";

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Global Layout for Modules */}
                <Route element={<GlobalLayout />}>
                    <Route path="/" element={<Homepage />} />
                    <Route path="/m01/pr/*" element={<Module01 />} />
                    <Route path="/m02/plan/*" element={<Module2Root />} />
                    <Route path="/m03/dossier/*" element={<Module03 />} />
                    <Route path="/m04/publish/*" element={<Module04 />} />
                    <Route path="/m05/submissions/*" element={<Module05 />} />
                    <Route path="/m06/evaluation/*" element={<Module06 />} />
                    <Route path="/m07/approval/*" element={<Module07 />} />
                    <Route path="/m08/contracts/*" element={<Module08 />} />
                    <Route path="/m09/acceptance/*" element={<Module09 />} />
                    <Route path="/m10/dashboard/*" element={<Module10 />} />
                    <Route path="/m11/asset-catalog/*" element={<Module11 />} />
                    <Route path="/m12/price-supplier/*" element={<Module12 />} />
                    <Route path="/m13/admin/*" element={<Module13 />} />
                </Route>

                {/* Fallback for sub-routes if needed, or redirect */}
                <Route path="*" element={<div className="p-10 text-center">404 - Page Not Found</div>} />
            </Routes>
        </BrowserRouter>
    );
}
