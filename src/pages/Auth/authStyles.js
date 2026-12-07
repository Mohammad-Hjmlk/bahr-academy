import { authButton } from "../../styles/buttons.js";

export const auth = {
  page: "min-h-screen overflow-hidden [direction:ltr] flex",

  sideImage: "absolute top-[15%] w-[550px] h-[500px] max-[700px]:hidden",
  left: "h-screen max-[700px]:hidden",
  right: "flex flex-col items-center pt-6 px-6 pb-8 [direction:rtl] max-[700px]:w-full",

  brand: "self-start flex items-center gap-2.5 text-(color:--color-primary) text-(length:--font-size-lg) font-semibold leading-8",
  brandLogo: "w-[70px] h-[60px] mt-[-7px]",

  steps: "w-[664px] min-h-[85px] flex justify-between relative items-start text-(length:--font-size-lg) max-[700px]:max-w-full max-[700px]:justify-center max-[700px]:mr-0 max-[700px]:mb-8",
  step: "flex flex-none flex-col items-center gap-2.5 text-center w-[120px] max-[700px]:w-[84px]",
  stepIdle: "text-(color:--color-text-secondary)",
  stepActive: "text-(color:--color-primary) font-bold",
  number: "w-9 h-9 flex justify-center items-center border-2 rounded-full bg-(color:--color-bg) text-(length:--font-size-base) font-bold",
  numberIdle: "border-(color:--color-border) text-(color:--color-border)",
  numberActive: "border-(color:--color-primary) text-(color:--color-primary)",
  title: "text-(length:--font-size-xs) leading-[1.8] whitespace-nowrap max-[700px]:whitespace-normal",

  line: "flex-1 h-[2.5px] mt-[17px] mx-[-42px] max-[700px]:mx-[-24px]",
  lineOn: "bg-(color:--color-primary)",
  lineOff: "bg-(color:--color-border)",

  formbox: "w-[300px] flex flex-col items-stretch max-[700px]:w-full max-[700px]:max-w-[300px] max-[700px]:mr-0 max-[700px]:mt-0",
  formTitle: "mb-4 text-(color:--color-text-strong) text-center text-(length:--font-size-xl) font-bold leading-normal max-[700px]:text-[28px]",
  formInfo: "w-full mb-[88px] text-(color:--color-text-secondary) text-center text-(length:--font-size-base) font-medium leading-[1.8]",
  form: "w-full flex flex-col items-stretch",
  formTop: "mt-[-70px]",
  label: "mb-3 text-(color:--color-text-primary) text-right text-(length:--font-size-base) font-bold indent-2",
  labelTop: "mt-[3px]",
  input: "max-w-[300px] h-11 px-3.5 border border-(color:--color-border) rounded-(--radius-lg) outline-none bg-(color:--color-bg-soft) text-(color:--color-text-primary) text-(length:--font-size-xs) text-right font-(family-name:--font-dana) placeholder:text-(color:--color-text-secondary) placeholder:opacity-100 focus:border-(color:--color-border-focus)",
  inputTop: "mt-[-5px]",
  inputLocked: "opacity-70 cursor-not-allowed",
  button: authButton,
  success: "text-[var(--color-success)]",

  account: "flex w-full justify-between items-center flex-wrap pr-1 mt-2 text-(length:--font-size-base)",
  accountText: "text-(color:--color-text-primary) text-(length:--font-size-base) font-medium",
  accountLink: "px-3 py-1.5 text-(color:--color-primary) text-(length:--font-size-base) font-medium no-underline whitespace-nowrap hover:underline",
  home: "min-h-[33px] self-center inline-flex justify-center items-center mt-2 px-4 py-1 border border-(color:--color-primary) rounded-(--radius-lg) text-(color:--color-primary) text-(length:--font-size-sm) font-bold no-underline whitespace-nowrap hover:bg-(color:--color-bg-muted)",
};