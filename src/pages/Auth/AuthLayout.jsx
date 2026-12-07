// import { Link } from "react-router-dom";
// import { routes } from "../../routes.js";
// import Stepper from "./Stepper.jsx";

// const variants = {
//   login: {
//     image: { src: "/picture/L2.png", className: "left-[10%]" },
//     left: "w-[40%] bg-(color:--color-secondary)",
//     right: "w-3/5 bg-[url(/picture/L1.png)] bg-no-repeat bg-position-[110%_130%] bg-size-[35%]",
//     formbox: "mr-[190px] mt-5",
//   },
//   sign: {
//     page: "bg-[url(/picture/1.png)] bg-no-repeat bg-position-[0%_0%] bg-size-[530px_590px] max-[700px]:bg-none",
//     left: "w-2/5 bg-[url(/picture/computer.png)] bg-no-repeat bg-position-[100%_100%] bg-size-[450px_450px]",
//     right: "w-3/5 bg-[url(/picture/2.png)] bg-no-repeat bg-position-[105%_106%] bg-size-[40%]",
//     steps: "mt-5 mb-[58px] mr-[190px]",
//     formbox: "mr-[210px] mt-[-20px]",
//   },
//   recovery: {
//     image: { src: "/picture/L3.png", className: "left-[12%]" },
//     left: "w-[35%] bg-(color:--color-secondary)",
//     right: "w-[65%] bg-[url(/picture/L1.png)] bg-no-repeat bg-position-[110%_130%] bg-size-[35%]",
//     steps: "max-w-[450px] justify-between mb-10 mr-[150px]",
//     formbox: "mr-[160px] mt-[-20px]",
//   },
//   twoStep: {
//     plain: true,
//     formbox: "mr-[190px] mt-5",
//   },
// };

// const homeLink = { to: routes.home, label: "صفحه اصلی" };

// const AuthLayout = ({ variant, title, info, steps, currentStep, account, back = homeLink, children }) => {
//   const v = variants[variant];

//   const page = `min-h-screen overflow-hidden [direction:ltr] flex ${v.page ?? ""}`;
//   const formbox = `w-[300px] flex flex-col items-stretch max-[700px]:w-full max-[700px]:max-w-[300px] max-[700px]:mr-0 max-[700px]:mt-0 ${v.formbox}`;

//   const heading = (
//     <>
//       <span className="mb-4 text-(color:--color-text-strong) text-center text-(length:--font-size-xl) font-bold leading-normal max-[700px]:text-[28px]">
//         {title}
//       </span>
//       <p className="w-full mb-[88px] text-(color:--color-text-secondary) text-center text-(length:--font-size-base) font-medium leading-[1.8]">
//         {info}
//       </p>
//     </>
//   );

//   if (v.plain) {
//     return (
//       <div className={page}>
//         <div className={formbox}>
//           {heading}
//           {children}
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className={page}>
//       {v.image && (
//         <img
//           src={v.image.src}
//           className={`absolute top-[15%] w-[550px] h-[500px] max-[700px]:hidden ${v.image.className}`}
//         />
//       )}
//       <div className={`h-screen max-[700px]:hidden ${v.left}`}></div>

//       <div className={`flex flex-col items-center pt-6 px-6 pb-8 [direction:rtl] max-[700px]:w-full ${v.right}`}>
//         <span className="self-start flex items-center gap-2.5 text-(color:--color-primary) text-(length:--font-size-lg) font-semibold leading-8">
//           <img src="/picture/logo 1.png" alt="لوگوی آکادمی" className="w-[70px] h-[60px] mt-[-7px]" />
//           آکادمی کدنویسی بحر
//         </span>

//         {steps && (
//           <div className={`w-[664px] min-h-[85px] flex justify-between relative items-start text-(length:--font-size-lg) max-[700px]:max-w-full max-[700px]:justify-center max-[700px]:mr-0 max-[700px]:mb-8 ${v.steps}`}>
//             <Stepper steps={steps} currentStep={currentStep} />
//           </div>
//         )}

//         <div className={formbox}>
//           {heading}
//           {children}

//           {account && (
//             <div className="flex w-full justify-between items-center flex-wrap pr-1 mt-2 text-(length:--font-size-base)">
//               <p className="text-(color:--color-text-primary) text-(length:--font-size-base) font-medium">{account.text}</p>
//               <Link
//                 to={account.to}
//                 className="px-3 py-1.5 text-(color:--color-primary) text-(length:--font-size-base) font-medium no-underline whitespace-nowrap hover:underline"
//               >
//                 {account.linkText}
//               </Link>
//             </div>
//           )}

//           <Link
//             to={back.to}
//             className="min-h-[33px] self-center inline-flex justify-center items-center mt-2 px-4 py-1 border border-(color:--color-primary) rounded-(--radius-lg) text-(color:--color-primary) text-(length:--font-size-sm) font-bold no-underline whitespace-nowrap hover:bg-(color:--color-bg-muted)"
//           >
//             {back.label}
//           </Link>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AuthLayout;