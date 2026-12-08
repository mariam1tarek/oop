enum Department {
  Engineering,
  HR,
  Sales,
  Operations,
}

enum EmployeeType {
  FullTime = "FULL_TIME",
  PartTime = "PART_TIME",
  Contractor = "CONTRACTOR",
}

interface Entity {
  readonly id: number;
}

interface Payable {
  calculatePay(): number;
}

interface Printable {
  toReport(): string;
}


function money(n: number): string {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function plain(n: number): string {
  return n.toLocaleString("en-US");
}

interface BaseData {
  id: number;
  name: string;
  department: Department;
}

type EmployeeData =
  | (BaseData & {
      type: EmployeeType.FullTime;
      monthlySalary: number;
      bonus: number;
    })
  | (BaseData & {
      type: EmployeeType.PartTime;
      hoursWorked: number;
      hourlyRate: number;
    })
  | (BaseData & { type: EmployeeType.Contractor; projectFee: number });

abstract class Employee implements Entity, Payable, Printable {
  abstract readonly type: EmployeeType;

  constructor(
    public readonly id: number,
    public name: string,
    public department: Department
  ) {}

  abstract calculatePay(): number;
  toReport(): string {
    return `${this.id} | ${this.name} | ${Department[this.department]} | ${money(
      this.calculatePay()
    )} EGP`;
  }

  static create(data: EmployeeData): Employee {
    switch (data.type) {
      case EmployeeType.FullTime:
        return new FullTimeEmployee(
          data.id,
          data.name,
          data.department,
          data.monthlySalary,
          data.bonus
        );
      case EmployeeType.PartTime:
        return new PartTimeEmployee(
          data.id,
          data.name,
          data.department,
          data.hoursWorked,
          data.hourlyRate
        );
      case EmployeeType.Contractor:
        return new Contractor(
          data.id,
          data.name,
          data.department,
          data.projectFee
        );
    }
  }
}

class FullTimeEmployee extends Employee {
  readonly type = EmployeeType.FullTime;

  constructor(
    id: number,
    name: string,
    department: Department,
    private monthlySalary: number,
    private bonus: number
  ) {
    super(id, name, department);
  }

  calculatePay(): number {
    const total = this.monthlySalary + this.bonus;
    return total - total * 0.1; 
  }
}

class PartTimeEmployee extends Employee {
  readonly type = EmployeeType.PartTime;

  constructor(
    id: number,
    name: string,
    department: Department,
    private hoursWorked: number,
    private hourlyRate: number
  ) {
    super(id, name, department);
  }

  calculatePay(): number {
    const normalHours = Math.min(this.hoursWorked, 120);
    const extraHours = Math.max(this.hoursWorked - 120, 0);
    return (
      normalHours * this.hourlyRate + extraHours * this.hourlyRate * 1.5
    );
  }
}

class Contractor extends Employee {
  readonly type = EmployeeType.Contractor;

  constructor(
    id: number,
    name: string,
    department: Department,
    private projectFee: number
  ) {
    super(id, name, department);
  }

  calculatePay(): number {
    return this.projectFee;
  }

  override toReport(): string {
    return super.toReport() + " (external)";
  }
}

class Repository<T extends Entity> {
  private items: T[] = [];

  add(item: T): void {
    this.items.push(item);
  }

  remove(id: number): void {
    this.items = this.items.filter((item) => item.id !== id);
  }

  getAll(): T[] {
    return [...this.items];
  }

  filter(predicate: (item: T) => boolean): T[] {
    return this.items.filter(predicate);
  }

  find(id: number): T | undefined;
  find(predicate: (item: T) => boolean): T | undefined;
  find(arg: number | ((item: T) => boolean)): T | undefined {
    if (typeof arg === "number") {
      return this.items.find((item) => item.id === arg);
    }
    return this.items.find(arg);
  }
}

class Payroll {
  constructor(private repo: Repository<Employee>) {}

  totalPayroll(): number {
    let total = 0;
    for (const emp of this.repo.getAll()) {
      total += emp.calculatePay();
    }
    return total;
  }

  payrollByDepartment(): Map<Department, number> {
    const result = new Map<Department, number>();
    result.set(Department.Engineering, 0);
    result.set(Department.HR, 0);
    result.set(Department.Sales, 0);
    result.set(Department.Operations, 0);

    for (const emp of this.repo.getAll()) {
      const current = result.get(emp.department) ?? 0;
      result.set(emp.department, current + emp.calculatePay());
    }
    return result;
  }

  highestPaid(): Employee {
    const all = this.repo.getAll();
    let best = all[0];
    if (!best) {
      throw new Error("No employees found");
    }
    for (const emp of all) {
      if (emp.calculatePay() > best.calculatePay()) {
        best = emp;
      }
    }
    return best;
  }
}

const repo = new Repository<Employee>();

const employeesData: EmployeeData[] = [
  {
    type: EmployeeType.FullTime,
    id: 1,
    name: "Mona",
    department: Department.Engineering,
    monthlySalary: 28000,
    bonus: 2000,
  },
  {
    type: EmployeeType.PartTime,
    id: 2,
    name: "Karim",
    department: Department.Sales,
    hoursWorked: 140,
    hourlyRate: 62,
  },
  {
    type: EmployeeType.Contractor,
    id: 3,
    name: "Youssef",
    department: Department.Engineering,
    projectFee: 40000,
  },
  {
    type: EmployeeType.FullTime,
    id: 4,
    name: "Hana",
    department: Department.HR,
    monthlySalary: 18000,
    bonus: 2000,
  },
  {
    type: EmployeeType.PartTime,
    id: 5,
    name: "Omar",
    department: Department.Engineering,
    hoursWorked: 110,
    hourlyRate: 200,
  },
  {
    type: EmployeeType.PartTime,
    id: 6,
    name: "Nour",
    department: Department.Sales,
    hoursWorked: 100,
    hourlyRate: 120,
  },
  {
    type: EmployeeType.Contractor,
    id: 7,
    name: "Ali",
    department: Department.Operations,
    projectFee: 14350,
  },
];

for (const data of employeesData) {
  repo.add(Employee.create(data));
}

for (const emp of repo.getAll()) {
  console.log(emp.toReport());
}

const payroll = new Payroll(repo);

console.log("...");
console.log(`Total payroll: ${money(payroll.totalPayroll())} EGP`);

const parts: string[] = [];
for (const [dept, total] of payroll.payrollByDepartment()) {
  parts.push(`${Department[dept]}: ${plain(total)}`);
}
console.log(parts.join(" | "));

const top = payroll.highestPaid();
console.log(`Highest paid: ${top.name} (${money(top.calculatePay())} EGP)`);

console.log(`find(3): ${repo.find(3)?.name}`);
console.log(`find by name: ${repo.find((e) => e.name === "Mona")?.name}`);