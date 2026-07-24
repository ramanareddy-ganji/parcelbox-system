package com.parcelbox.backend.service;

import com.parcelbox.backend.entity.*;
import com.parcelbox.backend.exception.*;
import com.parcelbox.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final DriverRepository driverRepository;
    private final BranchRepository branchRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AttendanceRepository attendanceRepository;
    private final TaskRepository taskRepository;

    // ---- Employees ----

    public Page<Employee> getAllEmployees(int page, int size, String department) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        if (department != null && !department.isBlank()) {
            return employeeRepository.findByDepartment(
                Employee.Department.valueOf(department), pageable);
        }
        return employeeRepository.findAll(pageable);
    }

    public Employee getEmployee(Long id) {
        return employeeRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Employee", id));
    }

    @Transactional
    public Employee saveEmployee(Employee employee) {
        // When user has no id the frontend is creating a new employee —
        // we need to persist the User first with a hashed password and role.
        User user = employee.getUser();
        if (user != null && user.getId() == null) {
            if (userRepository.existsByEmail(user.getEmail())) {
                throw new BusinessException("Email already in use: " + user.getEmail());
            }
            Role role = roleRepository.findByName("ROLE_EMPLOYEE")
                .orElseGet(() -> roleRepository.findByName("ROLE_CUSTOMER")
                    .orElseThrow(() -> new BusinessException("No suitable role found for employee user")));
            // Generate a temporary random password; admin can reset it later
            user.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
            user.setRole(role);
            if (user.getLastName() == null) user.setLastName("");
            user = userRepository.save(user);
            employee.setUser(user);
        }
        return employeeRepository.save(employee);
    }

    @Transactional
    public void deleteEmployee(Long id) {
        Employee e = getEmployee(id);
        e.setIsActive(false);
        employeeRepository.save(e);
    }

    // ---- Drivers ----

    public Page<Driver> getAllDrivers(int page, int size) {
        return driverRepository.findAll(PageRequest.of(page, size, Sort.by("driverCode").ascending()));
    }

    public List<Driver> getAvailableDrivers() {
        return driverRepository.findByStatusAndIsActiveTrue(Driver.DriverStatus.AVAILABLE);
    }

    public Driver getDriver(Long id) {
        return driverRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Driver", id));
    }

    @Transactional
    public Driver saveDriver(Driver driver) {
        return driverRepository.save(driver);
    }

    // ---- Branches ----

    public List<Branch> getAllBranches() {
        return branchRepository.findByIsActiveTrueOrderByNameAsc();
    }

    public Branch getBranch(Long id) {
        return branchRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Branch", id));
    }

    @Transactional
    public Branch saveBranch(Branch branch) {
        return branchRepository.save(branch);
    }

    // ---- Attendance ----

    @Transactional
    public Attendance markAttendance(Long employeeId, Attendance.AttendanceStatus status,
                                      String notes) {
        Employee emp = getEmployee(employeeId);
        LocalDate today = LocalDate.now();
        Attendance att = attendanceRepository.findByEmployeeIdAndDate(employeeId, today)
            .orElse(Attendance.builder().employee(emp).date(today).build());
        att.setStatus(status);
        att.setNotes(notes);
        if (att.getCheckIn() == null) {
            att.setCheckIn(java.time.LocalDateTime.now());
        }
        return attendanceRepository.save(att);
    }

    public Page<Attendance> getAttendance(Long employeeId, int page, int size) {
        return attendanceRepository.findByEmployeeIdOrderByDateDesc(
            employeeId, PageRequest.of(page, size));
    }

    // ---- Tasks ----

    @Transactional
    public Task createTask(Task task) {
        return taskRepository.save(task);
    }

    public Page<Task> getTasks(Long employeeId, int page, int size) {
        return taskRepository.findByAssignedToIdOrderByDueDateAsc(
            employeeId, PageRequest.of(page, size));
    }

    @Transactional
    public Task updateTaskStatus(Long taskId, Task.TaskStatus status) {
        Task task = taskRepository.findById(taskId)
            .orElseThrow(() -> new ResourceNotFoundException("Task", taskId));
        task.setStatus(status);
        if (status == Task.TaskStatus.COMPLETED) {
            task.setCompletedAt(java.time.LocalDateTime.now());
        }
        return taskRepository.save(task);
    }
}
