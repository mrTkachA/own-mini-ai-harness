// import { inspect } from 'node:util';

// const greeting = process.env.GREETING || 'Привіт!';
// const intervalMs = Number(process.env.INTERVAL_MS) || 2000;

//
// setInterval(() => {
//   // console.log(greeting);
//   process.stdout.write(greeting + '\n')
// }, intervalMs);
//


process.stdin.on('data', (data) => {
  const message = data.toString();
  process.stdout.write(`🤷 ${message}`);
})