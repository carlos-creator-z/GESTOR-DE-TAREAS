import mongoose from 'mongoose';
import { calculateDeadline } from '../services/calculateDeadline.js';

const taskSchema = new mongoose.Schema({
    Title: {
        type: String,
        required: true

    },
    Description: {
        type: String,
        required: true
    },
    Priority: {
        type: String,
        enum: ['Baja', 'Media', 'Alta'],
        required: true
    },
    StartDate: {
        type: Date,
        default: Date.now,
 
      
      
    },
    Deadline: {
       type: Date,
      
       
    },
    Estado: {
        type: String,
        enum: ['Pendiente', 'En Progreso','Finalizado'],
        required: true
    }
    },
    {timestamps:true},
);

// Middleware pre-save para calcular el deadline automáticamente
taskSchema.pre('save', function(next) {
    if (!this.Deadline && this.StartDate) {
        this.Deadline = calculateDeadline(this.StartDate);
        console.log(`Deadline calculado: ${this.Deadline}`);
    }
   
});

export default mongoose.model('Task', taskSchema );