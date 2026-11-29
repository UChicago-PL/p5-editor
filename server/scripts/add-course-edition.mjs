import { parseArgs } from 'node:util';
import mongoose from 'mongoose';
import { exit } from 'node:process';

const { values } = parseArgs({
  options: {
    name: { type: 'string' },
    password: { type: 'string' },
    'project-name-template': { type: 'string' },
  }
});

if(!(values.name && values.password && values['project-name-template'])) {
  console.log("Missing arguments (need --name, --password, and --project-name-template)");
  exit(1);
}

await mongoose.connect(process.env.MONGO_URL, { useNewUrlParser: true, useUnifiedTopology: true });
await mongoose.connection.collection('courseeditions').insertOne({
  name: values.name,
  simplePassword: values.password,
  projectNameTemplate: values['project-name-template'],
  classroomInvite: "none",
  accessAllowed: true
});
await mongoose.disconnect();
