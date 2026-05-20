import Task from '../models/Task.js'

export const getTask = async (req, res, next) => {
    try {
      const{ id} = req.params;

      const task = await Task.findById(id);

        if (!task) {
            return res.status(404).json({
                 message: 'tarea no encontrada' 
                });
        }
        res.status(200).json({
            success: true,
            data: task

        })

    } catch (error) {
        next(error);
    }
}

export const getTasks = async (req, res, next) => {
    try {
        const { type } = req.query;

        const task = await Task.find(type ? { type } : {});

        res.status(200).json({
            success: true,
            data: task
        })

    } catch (error) {
        next(error);
    }
};


export const createTask = async (req, res, next) => {
    try {
        const{ Title, Description, Priority, Estado} = req.body;

        if (!Title || !Description || !Priority || !Estado) {
            return res.status(400).json({
                error: true,
                message: 'Todos los campos son obligatorios'
            });
        }

        const existingTask = await Task.findOne({ Title });

        if (existingTask) {
            return res.status(400).json({
                error: true,
                message: 'Ya existe una tarea con el mismo nombre'
            });
        }
        
        const newTask = new Task({
            Title,
            Description,
            Priority,  
            Estado
        });

        await newTask.save();

        res.status(201).json({
            success: true,
            data: newTask,
            message: 'tu tarea ha sido creada'
        });
    } catch (error) {
        next(error);
    }

    
}


export const deleteTask = async (req, res, next) => {
    try {
        const { id } = req.params;
        const task = await Task.findByIdAndDelete(id);
        if (!task) {
            return res.status(404).json({
                error: true,
                message: 'tarea no encontrada'
            });

        }
        res.status(200).json({
            success: true,
            message: 'tarea eliminada'
        });
    } catch (error) {
        next(error);
    };
}

export const updateTask = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { Title, Description, Priority, Estado } = req.body;

       const updatedTask = await Task.findByIdAndUpdate(
            id,
            {
                Title,
                Description,
                Priority,
                Estado
            },
            { new: true, runValidators: true }
        );
        if (!updatedTask) {
         return res.status(404).json({
                error: true,
                message: 'tarea no encontrada'
            });
        }
        res.status(200).json({
            success: true,
            data: updatedTask,
            message: 'tarea actualizada'
        });
    } catch (error) {
        next(error);
    }

        
}
