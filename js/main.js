// المشروع النهائي: نظام إدارة النتائج
// الاسم: مازن حسين فوزى حسين ابو زيد

// كلاس الطالب مع الحقول المخفية وحارس الأمان
class Student {
  #name;
  #grade1;
  #grade2;
  #grade3;
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    this.name = name;
    this.grade1 = grade1;
    this.grade2 = grade2;
    this.grade3 = grade3;
    this.attendance = attendance;
  }

  // دالة مساعدة للتأكد أن القيمة رقم بين 0 و 100
  #checkValue(value, label) {
    if (value === "" || value === null || value === undefined) {
      throw new Error(`حقل ${label} فارغ، من فضلك أدخل قيمة`);
    }
    const num = Number(value);
    if (isNaN(num)) {
      throw new Error(`${label} لازم تكون رقم`);
    }
    if (num < 0 || num > 100) {
      throw new Error(`${label} لازم تكون بين 0 و 100`);
    }
    return num;
  }

  get name() { return this.#name; }
  set name(value) {
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error("اسم الطالب فارغ، من فضلك أدخل الاسم");
    }
    this.#name = value.trim();
  }

  get grade1() { return this.#grade1; }
  set grade1(value) { this.#grade1 = this.#checkValue(value, "درجة المادة الأولى"); }

  get grade2() { return this.#grade2; }
  set grade2(value) { this.#grade2 = this.#checkValue(value, "درجة المادة الثانية"); }

  get grade3() { return this.#grade3; }
  set grade3(value) { this.#grade3 = this.#checkValue(value, "درجة المادة الثالثة"); }

  get attendance() { return this.#attendance; }
  set attendance(value) { this.#attendance = this.#checkValue(value, "نسبة الحضور"); }

  getAverage() {
    return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
  }
}

// سلة حفظ الطلاب
const studentsList = [];

// الإمساك بعناصر الشاشة
const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");
const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");
const totalCount = document.getElementById("totalCount");
const passCount = document.getElementById("passCount");
const mercyCount = document.getElementById("mercyCount");
const themeBtn = document.getElementById("themeBtn");

// تحديد حالة الطالب من المتوسط
function getStatus(avg) {
  if (avg >= 50) {
    return { text: "ناجح", chip: "chip-pass", bar: "bg-success" };
  } else if (avg >= 40) {
    return { text: "رأفة", chip: "chip-mercy", bar: "bg-warning" };
  } else {
    return { text: "راسب", chip: "chip-fail", bar: "bg-danger" };
  }
}

// عداد متحرك للأرقام
function animateNumber(element, target) {
  const start = Number(element.textContent);
  const steps = 15;
  let step = 0;
  const timer = setInterval(() => {
    step++;
    element.textContent = Math.round(start + ((target - start) * step) / steps);
    if (step >= steps) {
      clearInterval(timer);
    }
  }, 30);
}

function updateCounters() {
  const pass = studentsList.filter((s) => s.getAverage() >= 50).length;
  const mercy = studentsList.filter((s) => s.getAverage() >= 40 && s.getAverage() < 50).length;
  animateNumber(totalCount, studentsList.length);
  animateNumber(passCount, pass);
  animateNumber(mercyCount, mercy);
}

// عرض قائمة الطلاب
function showStudents() {
  const items = studentsList
    .map((s, index) => {
      const avg = s.getAverage();
      const status = getStatus(avg);
      // الحركة تظهر على آخر طالب تمت إضافته فقط
      const animation = index === studentsList.length - 1 ? "fade-slide" : "";
      return `<li class="list-group-item student-item ${animation}">
        <div class="student-row">
          <span><i class="bi bi-person-circle"></i> ${escapeHtml(s.name)}</span>
          <span><span class="chip ${status.chip}">${status.text}</span> <span class="avg-text">${avg.toFixed(1)}</span></span>
        </div>
        <div class="progress"><div class="progress-bar ${status.bar}" style="width: ${avg}%"></div></div>
      </li>`;
    })
    .join("");
  studentsBox.innerHTML = `<ul class="list-group">${items}</ul>`;
  updateCounters();
}

// حتى لا يتحول اسم فيه رموز HTML إلى كود
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// زر إضافة طالب
addBtn.onclick = function () {
  try {
    const student = new Student(
      nameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );
    studentsList.push(student);
    errorBox.innerHTML = "";
    showStudents();

    nameInput.value = "";
    grade1Input.value = "";
    grade2Input.value = "";
    grade3Input.value = "";
    attendanceInput.value = "";
  } catch (error) {
    errorBox.innerHTML = error.message;
    // إعادة تشغيل حركة الاهتزاز
    errorBox.classList.remove("shake");
    void errorBox.offsetWidth;
    errorBox.classList.add("shake");
  }
};

// زر لجنة الرأفة
mercyBtn.onclick = function () {
  // Filter: المتوسط بين 40 و 49
  const struggling = studentsList.filter((s) => {
    const avg = s.getAverage();
    return avg >= 40 && avg <= 49;
  });

  // Map: إضافة 5 درجات رأفة
  const afterMercy = struggling.map((s) => ({
    name: s.name,
    newAverage: s.getAverage() + 5
  }));

  // Reduce: مجموع المتوسطات الجديدة
  const total = afterMercy.reduce((sum, s) => sum + s.newAverage, 0);
  const overall = afterMercy.length > 0 ? total / afterMercy.length : 0;

  reportBox.classList.remove("fade-slide");
  void reportBox.offsetWidth;
  reportBox.classList.add("fade-slide");

  if (afterMercy.length === 0) {
    reportBox.innerHTML = `<div class="alert alert-info mb-0">لا يوجد طلاب متعثرون (متوسطهم بين 40 و 49).</div>`;
    return;
  }

  const namesHtml = afterMercy
    .map((s) => `<li><i class="bi bi-arrow-up-circle-fill text-success"></i> ${escapeHtml(s.name)} (بعد الرأفة: ${s.newAverage.toFixed(1)})</li>`)
    .join("");

  reportBox.innerHTML = `
    <div class="text-center mb-3">
      <div class="report-number">${afterMercy.length}</div>
      <div>عدد الطلاب المتعثرين</div>
    </div>
    <p class="mb-1"><strong>الأسماء:</strong></p>
    <ul class="report-list">${namesHtml}</ul>
    <p class="mb-0"><strong>المتوسط العام بعد الرأفة:</strong> <span class="report-number fs-5">${overall.toFixed(2)}</span></p>
  `;
};

// تبديل الوضع الفاتح والداكن
themeBtn.onclick = function () {
  const html = document.documentElement;
  if (html.getAttribute("data-theme") === "light") {
    html.setAttribute("data-theme", "dark");
    themeBtn.innerHTML = '<i class="bi bi-sun-fill"></i>';
  } else {
    html.setAttribute("data-theme", "light");
    themeBtn.innerHTML = '<i class="bi bi-moon-stars-fill"></i>';
  }
};
