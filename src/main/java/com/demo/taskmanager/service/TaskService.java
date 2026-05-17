package com.demo.taskmanager.service;

import com.demo.taskmanager.model.Task;
import com.demo.taskmanager.repository.TaskRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
import java.util.Map;
import java.util.HashMap;

@Service
public class TaskService {

    @Autowired
    private TaskRepository taskRepository;

    public List<Task> getAllTasks() {
        return taskRepository.findAllOrderByCreatedAtDesc();
    }

    public Optional<Task> getTaskById(Long id) {
        return taskRepository.findById(id);
    }

    public Task createTask(Task task) {
        if (task.getStatus() == null) task.setStatus("TODO");
        if (task.getPriority() == null) task.setPriority("MEDIUM");
        return taskRepository.save(task);
    }

    public Task updateTask(Long id, Task updatedTask) {
        return taskRepository.findById(id).map(task -> {
            task.setTitle(updatedTask.getTitle());
            task.setDescription(updatedTask.getDescription());
            task.setStatus(updatedTask.getStatus());
            task.setPriority(updatedTask.getPriority());
            task.setCategory(updatedTask.getCategory());
            task.setDueDate(updatedTask.getDueDate());
            return taskRepository.save(task);
        }).orElseThrow(() -> new RuntimeException("Task not found with id: " + id));
    }

    public void deleteTask(Long id) {
        taskRepository.deleteById(id);
    }

    public List<Task> getTasksByStatus(String status) {
        return taskRepository.findByStatus(status);
    }

    public List<Task> getTasksByPriority(String priority) {
        return taskRepository.findByPriority(priority);
    }

    public List<String> getAllCategories() {
        return taskRepository.findAllCategories();
    }

    public Map<String, Long> getStats() {
        List<Task> all = taskRepository.findAll();
        Map<String, Long> stats = new HashMap<>();
        stats.put("total", (long) all.size());
        stats.put("todo", all.stream().filter(t -> "TODO".equals(t.getStatus())).count());
        stats.put("inProgress", all.stream().filter(t -> "IN_PROGRESS".equals(t.getStatus())).count());
        stats.put("done", all.stream().filter(t -> "DONE".equals(t.getStatus())).count());
        stats.put("high", all.stream().filter(t -> "HIGH".equals(t.getPriority())).count());
        stats.put("medium", all.stream().filter(t -> "MEDIUM".equals(t.getPriority())).count());
        stats.put("low", all.stream().filter(t -> "LOW".equals(t.getPriority())).count());
        return stats;
    }
}
