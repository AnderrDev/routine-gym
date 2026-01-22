import { clsx } from "clsx";

interface StepIndicatorProps {
    currentStep: number;
    totalSteps: number;
}

export const StepIndicator = ({ currentStep, totalSteps }: StepIndicatorProps) => {
    return (
        <div className="flex items-center justify-center gap-2 mb-6">
            {Array.from({ length: totalSteps }).map((_, index) => {
                const stepNumber = index + 1;
                const isActive = stepNumber <= currentStep;

                return (
                    <div key={index} className="flex items-center">
                        {/* Dot/Bar */}
                        <div
                            className={clsx(
                                "h-1.5 rounded-full transition-all duration-300",
                                stepNumber === currentStep ? "w-8 bg-gym-accent shadow-[0_0_10px_rgba(239,68,68,0.5)]" :
                                    isActive ? "w-4 bg-gym-accent/50" : "w-1.5 bg-gym-border/50"
                            )}
                        />
                    </div>
                );
            })}
        </div>
    );
};
