
/* =====================================
   1- القائمة الرئيسية
===================================== */

const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.textContent = isOpen ? '×' : '☰';
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.textContent = '☰';
    });
  });
}


/* =====================================
   2- ظهور الأقسام بسلاسة
===================================== */

const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach(item => observer.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('visible'));
}


/* =====================================
   3- تحديث السنة تلقائيًا
===================================== */

const yearElement = document.getElementById('year');

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}


/* =====================================
   4- التحقق من بيانات الحجز
===================================== */

const bookingForm = document.getElementById('bookingForm');
const nameInput = document.getElementById('patientName');
const phoneInput = document.getElementById('patientPhone');

const preferredDay = document.getElementById('preferredDay');
const preferredMonth = document.getElementById('preferredMonth');
const preferredYear = document.getElementById('preferredYear');

// التحقق من الاسم
if (nameInput) {
  nameInput.addEventListener('input', () => {
    nameInput.value = nameInput.value.replace(/[^\p{L}\s]/gu, '');

    nameInput.setCustomValidity(
      nameInput.value.trim()
        ? ''
        : 'من فضلك اكتبي الاسم بالحروف فقط.'
    );
  });
}

// التحقق من رقم الهاتف
if (phoneInput) {
  phoneInput.addEventListener('input', () => {
    const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
    const persianDigits = '۰۱۲۳۴۵۶۷۸۹';

    phoneInput.value = phoneInput.value
      .replace(/[٠-٩۰-۹]/g, digit => {
        const arabicIndex = arabicDigits.indexOf(digit);
        return String(
          arabicIndex >= 0
            ? arabicIndex
            : persianDigits.indexOf(digit)
        );
      })
      .replace(/[^0-9]/g, '')
      .slice(0, 11);

    phoneInput.setCustomValidity(
      phoneInput.value.length === 11
        ? ''
        : 'رقم الهاتف يجب أن يتكون من 11 رقمًا بالضبط.'
    );
  });
}


/* =====================================
   5- إرسال الحجز إلى واتساب
===================================== */

if (bookingForm) {
  bookingForm.addEventListener('submit', event => {
    event.preventDefault();

    if (!nameInput || !phoneInput) {
      alert('تأكد من وجود خانة الاسم ورقم الهاتف في نموذج الحجز.');
      return;
    }

    nameInput.value = nameInput.value.trim().replace(/\s+/g, ' ');
    phoneInput.value = phoneInput.value.trim();

    if (!nameInput.value) {
      nameInput.setCustomValidity('من فضلك اكتبي الاسم.');
    } else {
      nameInput.setCustomValidity('');
    }

    if (!/^\d{11}$/.test(phoneInput.value)) {
      phoneInput.setCustomValidity(
        'رقم الهاتف يجب أن يتكون من 11 رقمًا بالضبط.'
      );
    } else {
      phoneInput.setCustomValidity('');
    }

    if (!bookingForm.reportValidity()) return;

    if (!preferredDay || !preferredMonth || !preferredYear) {
      alert('تأكد من وجود خانات اليوم والشهر والسنة في HTML.');
      return;
    }

    const day = Number(preferredDay.value);
    const month = Number(preferredMonth.value);
    const year = Number(preferredYear.value);

    if (!day || !month || !year) {
      alert('من فضلك أدخل اليوم والشهر والسنة.');
      return;
    }

    const appointmentDate = new Date(year, month - 1, day);
    appointmentDate.setHours(0, 0, 0, 0);

    if (
      appointmentDate.getFullYear() !== year ||
      appointmentDate.getMonth() !== month - 1 ||
      appointmentDate.getDate() !== day
    ) {
      alert('من فضلك أدخل تاريخًا صحيحًا.');
      return;
    }

    // منع الحجز يوم الجمعة
    if (appointmentDate.getDay() === 5) {
      alert('يوم الجمعة غير متاح، اختاري يومًا آخر.');
      return;
    }

    // منع اختيار تاريخ سابق
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (appointmentDate < today) {
      alert('لا يمكن اختيار تاريخ سابق.');
      return;
    }

    const serviceElement = document.getElementById('service');
    const timeElement = document.getElementById('preferredTime');
    const formStatus = document.getElementById('formStatus');

    const name = nameInput.value;
    const phone = phoneInput.value;
    const service = serviceElement
      ? serviceElement.value
      : 'لم يتم تحديد نوع الاستشارة';

    const time = timeElement
      ? timeElement.value
      : 'لم يتم تحديد الموعد';

    const message =
`السلام عليكم، أرغب في حجز موعد بعيادة د. وليد مسعد البديوي.

الاسم: ${name}
رقم الهاتف: ${phone}
نوع الاستشارة: ${service}
اليوم المناسب: ${day}/${month}/${year}
المعاد المناسب: ${time}`;

    if (formStatus) {
      formStatus.textContent =
        'جاري فتح واتساب برسالة الحجز الجاهزة...';
    }

    const whatsappUrl =
      'https://wa.me/201223452514?text=' +
      encodeURIComponent(message);

    window.location.href = whatsappUrl;
  });
}


/* =====================================
   6- أدوات حساب الحمل والتبويض
===================================== */

// تنسيق التاريخ
const formatArabicDate = date => {
  return new Intl.DateTimeFormat('ar-EG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(date);
};

// إضافة أيام إلى التاريخ
const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

// قراءة التاريخ من ثلاث خانات
const getDateFromParts = (dayId, monthId, yearId) => {
  const dayElement = document.getElementById(dayId);
  const monthElement = document.getElementById(monthId);
  const yearElement = document.getElementById(yearId);

  if (!dayElement || !monthElement || !yearElement) {
    return null;
  }

  const day = Number(dayElement.value);
  const month = Number(monthElement.value);
  const year = Number(yearElement.value);

  if (!day || !month || !year) {
    return null;
  }

  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  date.setHours(0, 0, 0, 0);
  return date;
};

// إظهار نتيجة الحاسبة
const showCalculatorResult = (element, html) => {
  if (!element) return;

  element.innerHTML = html;
  element.classList.add('show');
};


/* =====================================
   7- حاسبة الحمل
===================================== */

const pregnancyCalculator =
  document.getElementById('pregnancyCalculator');

if (pregnancyCalculator) {
  pregnancyCalculator.addEventListener('submit', event => {
    event.preventDefault();

    const result = document.getElementById('pregnancyResult');

    const lastPeriod = getDateFromParts(
      'pregnancyDay',
      'pregnancyMonth',
      'pregnancyYear'
    );

    if (!lastPeriod) {
      showCalculatorResult(
        result,
        'من فضلك أدخلي تاريخًا صحيحًا: اليوم والشهر والسنة.'
      );
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (lastPeriod > today) {
      showCalculatorResult(
        result,
        'تاريخ آخر دورة لا يمكن أن يكون في المستقبل.'
      );
      return;
    }

    const elapsedDays = Math.floor(
      (today - lastPeriod) / 86400000
    );

    const weeks = Math.floor(elapsedDays / 7);
    const days = elapsedDays % 7;

    const dueDate = addDays(lastPeriod, 280);

    showCalculatorResult(
      result,
      `
        <h3>نتيجة حساب الحمل</h3>

        <p>
          عمر الحمل التقريبي:
          <strong>${weeks} أسبوع و${days} يوم</strong>
        </p>

        <p>
          موعد الولادة المتوقع:
          <strong>${formatArabicDate(dueDate)}</strong>
        </p>

        <small>
          النتيجة تقديرية، ويجب تأكيد عمر الحمل وموعد الولادة مع الطبيب.
        </small>
      `
    );
  });
}


/* =====================================
   8- حاسبة التبويض
===================================== */

const ovulationCalculator =
  document.getElementById('ovulationCalculator');

if (ovulationCalculator) {
  ovulationCalculator.addEventListener('submit', event => {
    event.preventDefault();

    const result = document.getElementById('ovulationResult');

    const lastPeriod = getDateFromParts(
      'ovulationDay',
      'ovulationMonth',
      'ovulationYear'
    );

    const cycleInput =
      document.getElementById('ovulationCycle');

    if (!lastPeriod) {
      showCalculatorResult(
        result,
        'من فضلك أدخلي تاريخًا صحيحًا: اليوم والشهر والسنة.'
      );
      return;
    }

    if (!cycleInput) {
      showCalculatorResult(
        result,
        'خانة طول الدورة غير موجودة في HTML.'
      );
      return;
    }

    const cycleLength = Number(cycleInput.value);

    if (
      !Number.isInteger(cycleLength) ||
      cycleLength < 1 ||
      cycleLength > 365
    ) {
      showCalculatorResult(
        result,
        'من فضلك اكتبي عدد أيام صحيحًا من 1 إلى 365.'
      );
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (lastPeriod > today) {
      showCalculatorResult(
        result,
        'تاريخ آخر دورة لا يمكن أن يكون في المستقبل.'
      );
      return;
    }

    const ovulationDate = addDays(
      lastPeriod,
      cycleLength - 14
    );

    const fertileStart = addDays(ovulationDate, -5);
    const fertileEnd = addDays(ovulationDate, 1);

    showCalculatorResult(
      result,
      `
        <h3>نتيجة حساب التبويض</h3>

        <p>
          يوم التبويض المتوقع:
          <strong>${formatArabicDate(ovulationDate)}</strong>
        </p>

        <p>
          بداية فترة الخصوبة:
          <strong>${formatArabicDate(fertileStart)}</strong>
        </p>

        <p>
          نهاية فترة الخصوبة:
          <strong>${formatArabicDate(fertileEnd)}</strong>
        </p>

        <small>
          الحساب تقديري وقد لا يكون دقيقًا، خصوصًا مع الدورات غير المنتظمة.
          لا يُستخدم كوسيلة لمنع الحمل.
        </small>
      `
    );
  });
}
