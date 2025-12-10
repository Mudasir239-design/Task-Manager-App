
const router = require('express').Router();
const User = require('../models/user');
const List = require('../models/list');

// ✅ 1. CREATE TASK (Logged in users ke liye)
router.post('/addTask', async (req, res) => {
    try {
        const { title, body, id } = req.body;

        console.log("Add task request:", { title, body, id });

        // Agar user logged in hai (id hai)
        if (id) {
            // 1: Find user
            const existingUser = await User.findById(id);
            if (!existingUser) {
                console.log("User not found with ID:", id);
                return res.status(404).json({ message: "User not found" });
            }

            console.log("User found:", existingUser.email);

            // 2: Create List with user ID
            const list = new List({
                title,
                body,
                user: existingUser._id
            });

            const savedList = await list.save();
            console.log("Task saved to DB:", savedList._id);

            // 3: Push list ID in user
            existingUser.lists.push(savedList._id);
            await existingUser.save();
            console.log("Task added to user's lists");

            return res.status(200).json({
                message: "Task added to database",
                list: savedList,
                savedToDB: true
            });

        }
        // Agar user logged in nahi hai
        else {
            // Sirf temporary task create karo, database mein save nahi
            const tempTask = {
                title,
                body,
                _id: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                createdAt: new Date(),
                isTemporary: true
            };

            console.log("Temporary task created (not saved to DB)");

            return res.status(200).json({
                message: "Task added temporarily (not saved to database)",
                task: tempTask,
                savedToDB: false
            });
        }

    } catch (error) {
        console.error("Add task error:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// ✅ 2. GET TASKS (Logged in users ke liye)
router.get('/getTasks/:id', async (req, res) => {
    try {
        const userId = req.params.id;
        console.log("Get tasks for user ID:", userId);

        // Agar userId 'temp' se start ho raha hai (non-logged in user)
        if (userId && userId.startsWith('temp_')) {
            console.log("Non-logged in user, returning empty array");
            return res.status(200).json({ lists: [] });
        }

        // Agar logged in user hai
        const lists = await List.find({ user: userId }).sort({ createdAt: -1 });
        console.log("Tasks found in DB:", lists.length);

        if (lists.length !== 0) {
            res.status(200).json({ lists });
        } else {
            res.status(200).json({ lists: [] });
        }

    } catch (error) {
        console.error("Get tasks error:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// ✅ 3. UPDATE TASK
router.put('/updateTask/:id', async (req, res) => {
    try {
        const { title, body, userId } = req.body;
        const taskId = req.params.id;

        console.log("Update task request:", { taskId, title, body, userId });

        // Check if task is temporary
        if (taskId.startsWith('temp_')) {
            console.log("Temporary task update");
            return res.status(200).json({
                message: "Temporary task updated locally",
                updatedTask: { _id: taskId, title, body }
            });
        }

        // Database task update
        const updatedTask = await List.findByIdAndUpdate(
            taskId,
            { title, body },
            { new: true }
        );

        if (!updatedTask) {
            console.log("Task not found in DB:", taskId);
            return res.status(404).json({ message: "Task not found" });
        }

        console.log("Task updated in DB:", taskId);
        return res.status(200).json({
            message: "Task updated successfully",
            updatedTask
        });

    } catch (error) {
        console.error("Update task error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
});

// ✅ 4. DELETE TASK
router.delete('/deleteTask/:id', async (req, res) => {
    try {
        const { userId } = req.body;
        const taskId = req.params.id;

        console.log("Delete task request:", { taskId, userId });

        // Check if task is temporary
        if (taskId.startsWith('temp_')) {
            console.log("Temporary task delete");
            return res.status(200).json({ message: "Temporary task deleted locally" });
        }

        // Database task delete
        const deletedTask = await List.findByIdAndDelete(taskId);

        if (!deletedTask) {
            console.log("Task not found in DB:", taskId);
            return res.status(404).json({ message: "Task not found" });
        }

        // Remove from user's lists array
        await User.findByIdAndUpdate(userId, {
            $pull: { lists: taskId }
        });

        console.log("Task deleted from DB:", taskId);
        return res.status(200).json({ message: "Task deleted successfully" });

    } catch (error) {
        console.error("Delete task error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
});

// ✅ 5. SAVE TEMPORARY TASKS TO DATABASE (when user logs in)
router.post('/saveTempTasks', async (req, res) => {
    try {
        const { userId, tempTasks } = req.body;

        console.log("Save temp tasks request:", { userId, tempTasksCount: tempTasks?.length });

        if (!userId || !tempTasks || !Array.isArray(tempTasks)) {
            return res.status(400).json({ message: "Invalid data" });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const savedTasks = [];

        for (const tempTask of tempTasks) {
            // Only save if it's a temporary task
            if (tempTask._id && tempTask._id.startsWith('temp_')) {
                const list = new List({
                    title: tempTask.title,
                    body: tempTask.body,
                    user: userId
                });

                const savedList = await list.save();
                user.lists.push(savedList._id);
                savedTasks.push(savedList);
            }
        }

        await user.save();

        console.log("Temporary tasks saved to DB:", savedTasks.length);
        return res.status(200).json({
            message: "Temporary tasks saved to database",
            savedTasks
        });

    } catch (error) {
        console.error("Save temp tasks error:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

module.exports = router;