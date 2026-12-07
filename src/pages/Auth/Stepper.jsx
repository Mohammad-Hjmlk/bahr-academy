import { Fragment } from "react";
import { auth } from "./authStyles.js";

const Stepper = ({ steps, currentStep }) =>
  steps.map((item, index) => {
    const isActive = index === currentStep;
    const isLast = index === steps.length - 1;

    return (
      <Fragment key={item.stepTitle}>
        <div className={`${auth.step} ${isActive ? auth.stepActive : auth.stepIdle}`}>
          <div className={`${auth.number} ${isActive ? auth.numberActive : auth.numberIdle}`}>
            {index + 1}
          </div>
          <p className={auth.title}>{item.stepTitle}</p>
        </div>

        {!isLast && (
          <div
            className={`${auth.line} ${currentStep > index ? auth.lineOn : auth.lineOff}`}
          />
        )}
      </Fragment>
    );
  });

export default Stepper;