import {addDays, differenceInDays} from 'date-fns';

export const calculateDeadline = (startDate = new Date()) => {
    const deadline = addDays(startDate, 3);
    console.log(`Tu límite para la tarea terminó después de 3 días: ${deadline}`);
    return deadline;
};

export const isExpired = (deadline) => {
    return new Date() > new Date(deadline);
};

export const getRemainingDays = (deadline) => {
    const today = new Date();
    const expiryDate = new Date(deadline);
    const remainingDays = differenceInDays(expiryDate, today);
    return remainingDays > 0 ? remainingDays : 0;
    
}