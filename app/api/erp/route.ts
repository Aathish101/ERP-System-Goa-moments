import {
  attendanceAction,
  correctAttendance,
  createTask,
  DEPARTMENTS,
  getUserById,
  indiaDateKey,
  isLeadership,
  listAllAttendance,
  listAllTasks,
  listAttendanceFor,
  listAttendanceHistory,
  listMissingClockOuts,
  listRecentActivity,
  listTasksFor,
  listUsers,
  monthlyAttendanceSummary,
  updateTask,
  userFromSession,
  type Department,
  type ERPTask,
} from "../../../db/erp";

function sessionToken(request: Request) {
  const cookie = request.headers.get("cookie") ?? "";
  const match = cookie.match(/(?:^|;\s*)gm_erp_session=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

async function currentUser(request: Request) {
  return userFromSession(sessionToken(request));
}

function errorResponse(error: unknown, status = 400) {
  return Response.json({ error: error instanceof Error ? error.message : "Unable to complete this action" }, { status });
}


  export async function GET(request: Request) {
  try {
    const user = await currentUser(request);

    if (!user) {
      return errorResponse(
        new Error("Your session has expired. Sign in again."),
        401
      );
    }

    const url = new URL(request.url);
    const historyFrom = url.searchParams.get("from");
    const historyTo = url.searchParams.get("to");
    const reportMonth = url.searchParams.get("month");

    const leadership = isLeadership(user);

    const [
      directory,
      allTasks,
      allAttendance,
      tasks,
      attendance,
      activity,
      missingClockOuts,
    ] = await Promise.all([
      listUsers(),
      listAllTasks(),
      listAllAttendance(),
      listTasksFor(user),
      listAttendanceFor(user),
      listRecentActivity(user),
      listMissingClockOuts(user),
    ]);

    let attendanceHistory:
      | Awaited<ReturnType<typeof listAttendanceHistory>>
      | undefined;

    if (historyFrom && historyTo) {
      attendanceHistory = await listAttendanceHistory(
        user,
        historyFrom,
        historyTo
      );
    }

    let monthlyReport:
      | Awaited<ReturnType<typeof monthlyAttendanceSummary>>
      | undefined;

    if (reportMonth && /^\d{4}-\d{2}$/.test(reportMonth)) {
      const [year, month] = reportMonth.split("-").map(Number);

      monthlyReport = await monthlyAttendanceSummary(
        user,
        year,
        month
      );
    }

    const today = indiaDateKey();

    const ownAttendance =
      allAttendance.find((row) => row.userId === user.id) ?? null;

    // Department-level summary
    const departmentSummaries = DEPARTMENTS.map((department) => {
      const members = directory.filter((person) =>
        person.departments.includes(department)
      );

      const departmentTasks = allTasks.filter(
        (task) => task.department === department
      );

      const presentIds = new Set(
        allAttendance
          .filter((row) =>
            members.some((person) => person.id === row.userId)
          )
          .map((row) => row.userId)
      );

      return {
        department,
        lead: "Team overview",
        teamSize: members.length,
        present: presentIds.size,
        working: allAttendance.filter(
          (row) => presentIds.has(row.userId) && !row.clockOut
        ).length,
        activeTasks: departmentTasks.filter(
          (task) => task.status !== "Completed"
        ).length,
        completedTasks: departmentTasks.filter(
          (task) => task.status === "Completed"
        ).length,
        averageProgress: departmentTasks.length
          ? Math.round(
              departmentTasks.reduce(
                (sum, task) => sum + task.progress,
                0
              ) / departmentTasks.length
            )
          : 0,
        currentWork: departmentTasks
          .filter((task) => task.status !== "Completed")
          .slice(0, 3)
          .map((task) => ({
            title: task.title,
            status: task.status,
            progress: task.progress,
          })),
      };
    });

    // Leadership gets the complete directory.
    // Employees get only their own profile.
    const scopedPeople = leadership
      ? directory
      : directory.filter((person) => person.id === user.id);

    const permissions = {
      leadership,
      canAssign: leadership,
      scope: leadership ? "company" : "self",
    };

    return Response.json({
      user,
      permissions,
      today,
      tasks,
      attendance,
      ownAttendance,
      missingClockOuts,
      attendanceHistory,
      monthlyReport,
      people: scopedPeople,

      // Do not expose the complete directory to employees.
      directory: leadership
        ? directory.map(({ username: _username, ...person }) => person)
        : scopedPeople.map(({ username: _username, ...person }) => person),

      departmentSummaries,
      activity,
    });
  } catch (error) {
    return errorResponse(error, 500);
  }
}
