'use strict';

const movementCont = document.querySelector('.movements');
const closeAccUser = document.querySelector('.closeAccountUser');
const closeAccPin = document.querySelector('.closeAccountPin');

const inputTransferAmount = document.querySelector('.trans-mo');
const inputTransferAccount = document.querySelector('.trans-acc');

const requestLoanBtn = document.querySelector('.requestLoanBtn');
const requestLoanInput = document.querySelector('.requestLoanInput');

const account1 = {
  owner: 'Shaker Ahmadzai',
  movements: [200, 450, -400, 3000, -650, -130, 70, 1300],
  interestRate: 1.2,
  pin: 1111,
  movementsDate: [
    '2023-11-01T13:15:33.035Z',
    '2023-11-30T09:48:16.867Z',
    '2023-12-25T06:04:23.90Z',
    '2023-01-25T14:18:46.235Z',
    '2023-01-25T14:18:06.386Z',
    '2024-05-23T14:18:06.371Z',
    '2024-05-24T14:18:06.371Z',
    '2024-05-25T18:58:40.894Z',
  ],
  currency: 'USD',
  locale: 'pt-PT',
};

const account2 = {
  owner: 'Hussain Ahmad',
  movements: [5000, 3400, -150, -789, -2132, -1000, 8500, -30],
  interestRate: 1.5,
  pin: 2222,

  movementsDate: [
    '2023-11-01T13:15:33.035Z',
    '2023-11-30T09:48:16.867Z',
    '2023-12-25T06:04:23.90Z',
    '2023-01-25T14:18:46.235Z',
    '2023-01-25T14:18:06.386Z',
    '2023-01-25T14:18:06.371Z',
    '2023-05-20T14:18:06.371Z',
    '2023-05-23T18:58:40.894Z',
  ],
  currency: 'EUR',
  locale: 'en-US',
};

const accounts = [account1, account2];

const formatDate = function (date, locale) {
  const calcDaysPassed = (date1, date2) =>
    Math.round(Math.abs((date2 - date1) / (1000 * 60 * 60 * 24)));

  const dayPassed = calcDaysPassed(new Date(), date);

  if (dayPassed === 0) return 'Today';
  if (dayPassed === 1) return 'Yesterday';
  if (dayPassed <= 7) return `${dayPassed} days ago`;

  return new Intl.DateTimeFormat(locale).format(date);
};

const formatCur = function (value, locale, currency) {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
  }).format(value);
};

const displayMovements = function (acc, sorted = false) {
  movementCont.innerHTML = '';

  const mov = sorted
    ? acc.movements.slice().sort((a, b) => a - b)
    : acc.movements;
  mov.forEach((move, i) => {
    const type = move > 0 ? 'deposit' : 'whitedrawl';

    const date = new Date(acc.movementsDate[i]);
    const displayDate = formatDate(date, acc.locale);
    const formatCurrency = formatCur(move, acc.locale, acc.currency);
    const html = `
        <div class="single-movement">
        <div class="movement-type-${type}">${i + 1} ${type}</div>
        <div class="movement-date">${displayDate}</div>
        <div class="movement-value">${formatCurrency}</div>
      </div>
        `;

    movementCont.insertAdjacentHTML('afterbegin', html);
  });
};

const calcDisplayBalance = function (acc) {
  acc.balance = acc.movements.reduce((acc, cur) => acc + cur, 0);
  document.querySelector('.balance-label').textContent = formatCur(
    acc.balance,
    acc.locale,
    acc.currency
  );
};

const createUsernames = function (accs) {
  accs.forEach(acc => {
    acc.username = acc.owner
      .toLowerCase()
      .split(' ')
      .map(el => el[0])
      .join('');
  });
};
createUsernames(accounts);

const calcDisplaySummary = function (acc) {
  const incomes = acc.movements
    .filter(mov => mov > 0)
    .reduce((acc, mov) => acc + mov, 0);
  document.querySelector('.statement .in').textContent = formatCur(
    incomes,
    acc.locale,
    acc.currency
  );

  const out = acc.movements
    .filter(mov => mov < 0)
    .reduce((acc, mov) => acc + mov, 0);
  document.querySelector('.statement .out').textContent = formatCur(
    Math.abs(out),
    acc.locale,
    acc.currency
  );

  const interest = acc.movements
    .filter(mov => mov > 0)
    .map(depo => (depo * acc.interestRate) / 100)
    .filter(depo => depo >= 1)
    .reduce((acc, depo) => acc + depo, 0);

  document.querySelector('.statement .intrest').textContent = formatCur(
    interest,
    acc.locale,
    acc.currency
  );
};

// Update UI

const updateUI = function (acc) {
  // Display movement
  displayMovements(acc);
  //Display balance
  calcDisplayBalance(acc);
  //Display summary
  calcDisplaySummary(acc);
};

// Implementing login

let currentAcccount, timer;

const logoutTimer = function () {
  const thick = function () {
    const minute = String(Math.trunc(time / 60)).padStart(2, 0);
    const sec = String(time % 60).padStart(2, 0);
    document.querySelector('.logout-timer').textContent = `${minute}:${sec}`;
    time--;
    if (time === 0) {
      document.querySelector('.app').style.opacity = 0;
      document.querySelector('.welcome_text').textContent =
        'Login to get started';

      clearInterval(timer);
    }
  };

  let time = 220;
  thick();
  const timer = setInterval(thick, 1000);

  return timer;
};

document.querySelector('.login_btn').addEventListener('click', function (e) {
  e.preventDefault();

  currentAcccount = accounts.find(
    acc => acc.username === document.querySelector('.login_input_user').value
  );

  if (
    currentAcccount?.pin ===
    Number(document.querySelector('.login_input_pin').value)
  ) {
    // Display welcome message
    document.querySelector('.welcome_text').textContent = `Welcome back, ${
      currentAcccount.owner.split(' ')[0]
    }`;

    document.querySelector('.app').style.opacity = 100;

    if (timer) clearInterval(timer);

    timer = logoutTimer();

    // create current date and time

    const now = new Date();
    const options = {
      hour: 'numeric',
      minute: 'numeric',
      month: 'long',
      year: 'numeric',
      day: 'numeric',
    };
    document.querySelector('.date').textContent = new Intl.DateTimeFormat(
      'en-US',
      options
    ).format(now);

    // updateUI
    updateUI(currentAcccount);
  }
});

document.querySelector('.tr-form-btn').addEventListener('click', function (e) {
  e.preventDefault();

  const amount = Number(inputTransferAmount.value);
  const receiverAcc = accounts.find(
    acc => acc.username === inputTransferAccount.value
  );
  inputTransferAmount.value = inputTransferAccount.value = '';

  console.log(amount, receiverAcc);

  if (
    amount > 0 &&
    receiverAcc &&
    currentAcccount.balance >= amount &&
    currentAcccount.username !== receiverAcc.username
  ) {
    currentAcccount.movements.push(-amount);
    receiverAcc.movements.push(amount);

    currentAcccount.movementsDate.push(new Date().toISOString());
    receiverAcc.movementsDate.push(new Date().toISOString());

    //update UI
    updateUI(currentAcccount);
  }
});

requestLoanBtn.addEventListener('click', function (e) {
  e.preventDefault();
  const amount = Number(requestLoanInput.value);
  if (
    amount > 0 &&
    currentAcccount.movements.some(mov => mov >= amount * 0.1)
  ) {
    currentAcccount.movements.push(amount);
    currentAcccount.movementsDate.push(new Date().toISOString());
    updateUI(currentAcccount);
  } else {
    alert('The amount you Entered is Not Valid!');
  }
  requestLoanInput.value = '';
});

document.querySelector('.closeAccBtn').addEventListener('click', function (e) {
  e.preventDefault();

  const confirmLogout = confirm('Do you realy want to log out');

  if (
    confirmLogout &&
    closeAccUser.value === currentAcccount.username &&
    Number(closeAccPin.value) === currentAcccount.pin
  ) {
    const index = accounts.findIndex(
      acc => acc.username === currentAcccount.username
    );
    accounts.splice(index, 1);

    document.querySelector('.app').style.opacity = 0;
    document.querySelector('.welcome_text').innerHTML = 'Log in to get started';
    document.querySelector('.login_input_user').innerHTML = '';
    document.querySelector('.login_input_pin').innerHTML = '';
  }
});

let sorted = false;
document.querySelector('.btnSort').addEventListener('click', function () {
  displayMovements(currentAcccount, !sorted);
  sorted = !sorted;
});

// const number = 3884764;

// const options = {
//   style: 'percent',
//   unit: 'celsius'
// }

// console.log(new Intl.NumberFormat('en-US',options).format(number));
// console.log(new Intl.NumberFormat('de-DE',options).format(number));
// console.log(new Intl.NumberFormat('ar-SY',options).format(number));
// console.log(new Intl.NumberFormat(navigator.language,options).format(number));
