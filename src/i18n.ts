import { createI18n } from "vue-i18n";
const dict = `Employee directory|បញ្ជីបុគ្គលិក
Employee details|ព័ត៌មានបុគ្គលិក
Add employee|បន្ថែមបុគ្គលិក
Edit employee|កែប្រែបុគ្គលិក
Delete employee|លុបបុគ្គលិក
Employee deleted|បានលុបបុគ្គលិក
Employee created|បានបង្កើតបុគ្គលិក
Employee updated|បានកែប្រែបុគ្គលិក
Inactive|អសកម្ម
All statuses|ស្ថានភាពទាំងអស់
Search employees|ស្វែងរកបុគ្គលិក
Search name, email, position…|ស្វែងរកឈ្មោះ អ៊ីមែល តួនាទី…
Enter a name, valid email and position|សូមបញ្ចូលឈ្មោះ អ៊ីមែលត្រឹមត្រូវ និងមុខតំណែង
Complete the work assignment|សូមបំពេញព័ត៌មានការងារ
Select at least one role|សូមជ្រើសរើសតួនាទីយ៉ាងតិចមួយ
Work assignment|ការចាត់តាំងការងារ
Not assigned|មិនបានកំណត់
Leave blank to keep current password|ទុកទទេដើម្បីរក្សាពាក្យសម្ងាត់បច្ចុប្បន្ន
Select one or more roles. Permissions are combined.|ជ្រើសរើសតួនាទីមួយ ឬច្រើន។ សិទ្ធិទាំងអស់នឹងត្រូវបានបញ្ចូលគ្នា។
Remove this employee and revoke access? History is preserved and the email stays reserved.|លុបបុគ្គលិកនេះ និងដកសិទ្ធិចូលប្រើ? ប្រវត្តិនឹងត្រូវរក្សាទុក ហើយអ៊ីមែលមិនអាចប្រើឡើងវិញបានទេ។
Reassign direct reports first|សូមកំណត់អ្នកគ្រប់គ្រងថ្មីសម្រាប់កូនក្រុមជាមុន
Reassign pending approvals first|សូមផ្ទេរការអនុម័តដែលកំពុងរង់ចាំជាមុន
Resolve pending requests first|សូមដោះស្រាយសំណើដែលកំពុងរង់ចាំជាមុន
Employee not found|រកមិនឃើញបុគ្គលិក
Invalid Unit Manager|ប្រធានអង្គភាពមិនត្រឹមត្រូវ
Email already in use|អ៊ីមែលនេះត្រូវបានប្រើរួចហើយ
Password required|សូមបញ្ចូលពាក្យសម្ងាត់
Departments|នាយកដ្ឋាន
Divisions|ផ្នែក
All Departments|នាយកដ្ឋានទាំងអស់
Find a department|ស្វែងរកនាយកដ្ឋាន
Show departments|បង្ហាញនាយកដ្ឋាន
Select Division|ជ្រើសរើសផ្នែក
Select Department|ជ្រើសរើសនាយកដ្ឋាន
Search divisions|ស្វែងរកផ្នែក
Search departments|ស្វែងរកនាយកដ្ឋាន
Select a division first|សូមជ្រើសរើសផ្នែកជាមុន
Please select a division|សូមជ្រើសរើសផ្នែក
Please select a department|សូមជ្រើសរើសនាយកដ្ឋាន
Create a division before adding departments|សូមបង្កើតផ្នែកមុននឹងបន្ថែមនាយកដ្ឋាន
Add division|បន្ថែមផ្នែក
Edit division|កែប្រែផ្នែក
Delete division|លុបផ្នែក
Create division|បង្កើតផ្នែក
Division name|ឈ្មោះផ្នែក
Add department|បន្ថែមនាយកដ្ឋាន
Create department|បង្កើតនាយកដ្ឋាន
Edit department|កែប្រែនាយកដ្ឋាន
Delete department|លុបនាយកដ្ឋាន
Department name|ឈ្មោះនាយកដ្ឋាន
Division not found|រកមិនឃើញផ្នែក
Department not found|រកមិនឃើញនាយកដ្ឋាន
This assignment is used by a leave policy|គោលការណ៍ច្បាប់កំពុងប្រើការកំណត់នេះ
This department has pending requests|នាយកដ្ឋាននេះមានសំណើកំពុងរង់ចាំ
Choose a valid division and department|សូមជ្រើសរើសផ្នែក និងនាយកដ្ឋានត្រឹមត្រូវ
Move or delete all departments first|សូមផ្លាស់ទី ឬលុបនាយកដ្ឋានទាំងអស់ជាមុន
Permission management|គ្រប់គ្រងសិទ្ធិប្រើប្រាស់
Permission name|ឈ្មោះសិទ្ធិ
Permission details|ព័ត៌មានសិទ្ធិ
Add permission|បន្ថែមសិទ្ធិ
Create permission|បង្កើតសិទ្ធិ
Edit permission|កែប្រែសិទ្ធិ
Delete permission|លុបសិទ្ធិ
Permission created|បានបង្កើតសិទ្ធិ
Permission updated|បានកែប្រែសិទ្ធិ
Permission deleted|បានលុបសិទ្ធិ
Permission name already exists|មានឈ្មោះសិទ្ធិនេះរួចហើយ
Enter a valid permission name|សូមបញ្ចូលឈ្មោះសិទ្ធិត្រឹមត្រូវ
Select at least one action|សូមជ្រើសរើសយ៉ាងហោចណាស់មួយសកម្មភាព
Search permissions|ស្វែងរកសិទ្ធិ
Permission list|បញ្ជីសិទ្ធិ
Role assignments|ការកំណត់តួនាទី
All permissions|សិទ្ធិទាំងអស់
Assigned roles|តួនាទីដែលបានកំណត់
No roles assigned|មិនទាន់កំណត់តួនាទី
Description|ការពិពណ៌នា
Allowed actions|សកម្មភាពដែលអនុញ្ញាត
Built-in permissions are protected|សិទ្ធិដែលមានស្រាប់ត្រូវបានការពារ
This permission is required for approvals|សិទ្ធិនេះចាំបាច់សម្រាប់ការអនុម័ត
Unassign this permission from all roles before deleting|សូមដកសិទ្ធិនេះពីតួនាទីទាំងអស់ជាមុន
Changes apply to all assigned roles|ការផ្លាស់ប្តូរអនុវត្តចំពោះតួនាទីពាក់ព័ន្ធទាំងអស់
Review assigned leave and attendance requests|ពិនិត្យសំណើច្បាប់ និងវត្តមានដែលបានចាត់តាំង
Manage leave policies and workflows|គ្រប់គ្រងគោលការណ៍ច្បាប់ និងលំហូរអនុម័ត
Read reports for your department|មើលរបាយការណ៍នាយកដ្ឋានរបស់អ្នក
Read and export organization reports|មើល និងនាំចេញរបាយការណ៍អង្គភាព
Generate attendance QR codes (System Administrator only)|បង្កើតកូដ QR សម្រាប់វត្តមាន (សម្រាប់អ្នកគ្រប់គ្រងប្រព័ន្ធប៉ុណ្ណោះ)
Read the organization audit log|មើលកំណត់ត្រាសវនកម្មអង្គភាព
Unknown permission|មិនស្គាល់សិទ្ធិ
Permission not found|រកមិនឃើញសិទ្ធិ
Roles|តួនាទី
Role management|ការគ្រប់គ្រងតួនាទី
Manage roles and their permissions|គ្រប់គ្រងតួនាទី និងសិទ្ធិប្រើប្រាស់
Add role|បន្ថែមតួនាទី
Edit role|កែប្រែតួនាទី
Create role|បង្កើតតួនាទី
Delete role|លុបតួនាទី
Role name|ឈ្មោះតួនាទី
All roles|តួនាទីទាំងអស់
Search roles|ស្វែងរកតួនាទី
Role details|ព័ត៌មានតួនាទី
Type|ប្រភេទ
Actions|សកម្មភាព
Built-in|ស្រាប់
Custom|បង្កើតថ្មី
Full access|សិទ្ធិពេញលេញ
Basic access|សិទ្ធិមូលដ្ឋាន
Role name already exists|មានឈ្មោះតួនាទីនេះរួចហើយ
Role not found|រកមិនឃើញតួនាទី
Enter a valid role name|សូមបញ្ចូលឈ្មោះតួនាទីត្រឹមត្រូវ
This role has full access and cannot be changed|តួនាទីនេះមានសិទ្ធិពេញលេញ ហើយមិនអាចកែប្រែបានទេ
Built-in roles cannot be deleted|មិនអាចលុបតួនាទីដែលមានស្រាប់បានទេ
Built-in role names are protected|មិនអាចកែប្រែឈ្មោះតួនាទីដែលមានស្រាប់បានទេ
This role is required for approvals|តួនាទីនេះចាំបាច់សម្រាប់ការអនុម័ត
All roles include basic employee access|គ្រប់តួនាទីមានសិទ្ធិមូលដ្ឋានរបស់បុគ្គលិក
Role created|បានបង្កើតតួនាទី
Role updated|បានកែប្រែតួនាទី
Role deleted|បានលុបតួនាទី
Branches|សាខា
Regions|តំបន់
Add region|បន្ថែមតំបន់
Add branch|បន្ថែមសាខា
Edit region|កែប្រែតំបន់
Edit branch|កែប្រែសាខា
Delete region|លុបតំបន់
Delete branch|លុបសាខា
Region name|ឈ្មោះតំបន់
Branch name|ឈ្មោះសាខា
Delete|លុប
This action cannot be undone|សកម្មភាពនេះមិនអាចត្រឡប់វិញបានទេ
This name already exists|មានឈ្មោះនេះរួចហើយ
Enter a valid name|សូមបញ្ចូលឈ្មោះត្រឹមត្រូវ
Move or delete all branches first|សូមផ្លាស់ទី ឬលុបសាខាទាំងអស់ជាមុន
Reassign employees before deleting|សូមផ្លាស់ប្តូរទីតាំងបុគ្គលិកមុនលុប
Region not found|រកមិនឃើញតំបន់
Branch not found|រកមិនឃើញសាខា
Assigned employees will follow this change|ទីតាំងបុគ្គលិកនឹងផ្លាស់ប្តូរតាមការកែប្រែនេះ
Directory updated|បញ្ជីបានធ្វើបច្ចុប្បន្នភាព
Create a region before adding branches|សូមបង្កើតតំបន់មុននឹងបន្ថែមសាខា
Region|តំបន់
Select Region|ជ្រើសរើសតំបន់
Select Branch|ជ្រើសរើសសាខា
All Branches|សាខាទាំងអស់
Search regions|ស្វែងរកតំបន់
Search branches|ស្វែងរកសាខា
Please select a region|សូមជ្រើសរើសតំបន់
Please select a branch|សូមជ្រើសរើសសាខា
Select a region first|សូមជ្រើសរើសតំបន់ជាមុន
No matches found|រកមិនឃើញលទ្ធផល
Branch directory|បញ្ជីសាខា
Find a branch|ស្វែងរកសាខា
Show branches|បង្ហាញសាខា
Reset|កំណត់ឡើងវិញ
Choose a valid region and branch|សូមជ្រើសរើសតំបន់ និងសាខាដែលត្រឹមត្រូវ
Workspace unavailable|មិនអាចចូលកន្លែងធ្វើការបាន
We couldn’t load your dashboard. Please retry or sign in again.|មិនអាចបង្ហាញផ្ទាំងគ្រប់គ្រងបានទេ។ សូមព្យាយាមម្ដងទៀត ឬចូលគណនីឡើងវិញ។
Permissions|សិទ្ធិប្រើប្រាស់
Department reports|របាយការណ៍នាយកដ្ឋាន
Division|ផ្នែក
Team|ក្រុមការងារ
Branch|សាខា
Regional|តំបន់
Monthly accrual|បង្គរប្រចាំខែ
Carry limit|ចំនួនថ្ងៃផ្ទេរអតិបរមា
Expiry month|ខែផុតកំណត់
Invalid image|រូបភាពមិនត្រឹមត្រូវ
Attach image|ភ្ជាប់រូបភាព
View attachment|មើលឯកសារភ្ជាប់
Ledger|បញ្ជីប្រតិបត្តិការ
Grant|ផ្តល់
Reserve|រក្សាទុក
Carry|ផ្ទេរ
Dashboard|ផ្ទាំងគ្រប់គ្រង
Workspace|កន្លែងធ្វើការ
My Leave|ច្បាប់ឈប់សម្រាក
Attendance|វត្តមាន
Approvals|ការអនុម័ត
Calendar|ប្រតិទិន
Account|គណនី
Administration|រដ្ឋបាល
Notifications|ការជូនដំណឹង
Settings|ការកំណត់
Sign out|ចាកចេញ
Good morning|អរុណសួស្តី
Good afternoon|ទិវាសួស្តី
Good evening|សាយណ្ហសួស្តី
Request leave|ស្នើសុំច្បាប់
Scan QR|ស្កេន QR
Check-in recorded|បានកត់ត្រាការចូលធ្វើការ
Check-out recorded|បានកត់ត្រាការចេញពីការងារ
Late check-in reason|ហេតុផលសម្រាប់ការចូលយឺត
Your check-in is after the scheduled start. Enter a reason to continue.|អ្នកបានចូលធ្វើការយឺតជាងម៉ោងកំណត់។ សូមបញ្ចូលមូលហេតុដើម្បីបន្ត។
Please enter a reason to continue|សូមបញ្ចូលមូលហេតុដើម្បីបន្ត
Continue to scan|បន្តទៅស្កេន
Please provide a reason for late check-in|សូមបញ្ជាក់មូលហេតុសម្រាប់ការចូលយឺត
Enter a valid reason|សូមបញ្ចូលមូលហេតុត្រឹមត្រូវ
Leave balances|សមតុល្យច្បាប់
View all|មើលទាំងអស់
Recent requests|សំណើថ្មីៗ
Today's attendance|វត្តមានថ្ងៃនេះ
Leave type|ប្រភេទច្បាប់
Dates|កាលបរិច្ឆេទ
Duration|រយៈពេល
Status|ស្ថានភាព
Annual Leave|ច្បាប់ប្រចាំឆ្នាំ
Sick Leave|ច្បាប់ឈឺ
Personal Leave|ច្បាប់ផ្ទាល់ខ្លួន
Special Leave|ច្បាប់ពិសេស
Maternity Leave|ច្បាប់មាតុភាព
Paternity Leave|ច្បាប់បិតុភាព
Compassionate Leave|ច្បាប់ធុរៈគ្រួសារ
Unpaid Leave|ច្បាប់គ្មានប្រាក់ខែ
days|ថ្ងៃ
day|ថ្ងៃ
left|នៅសល់
used|បានប្រើ
booked|បានកក់
available|អាចប្រើបាន
Pending|រង់ចាំ
Approved|បានអនុម័ត
Rejected|បានបដិសេធ
Returned|បានបញ្ជូនត្រឡប់
Withdrawn|បានដក
Cancelled|បានលុបចោល
Check in|ចូលធ្វើការ
Check out|ចេញពីធ្វើការ
Check-in|ម៉ោងចូល
Check-out|ម៉ោងចេញ
Not checked in|មិនទាន់ចូល
Checked in|បានចូល
Day off|ថ្ងៃសម្រាក
On leave|កំពុងឈប់សម្រាក
Missing check-in|ខកខានចុះវត្តមានចូល
Missing check-out|ខកខានចុះវត្តមានចេញ
Early departure|ចេញមុនម៉ោង
Completed|បានបញ្ចប់
Late|យឺត
Attendance history|ប្រវត្តិវត្តមាន
Request correction|ស្នើសុំកែតម្រូវ
Correction|កែតម្រូវ
Corrected|បានកែ
Request history|ប្រវត្តិសំណើ
Start date|ថ្ងៃចាប់ផ្តើម
End date|ថ្ងៃបញ្ចប់
Date|កាលបរិច្ឆេទ
Choose working days|ជ្រើសរើសថ្ងៃធ្វើការ
Full-day leave can include multiple dates|ការសុំច្បាប់ពេញថ្ងៃអាចជ្រើសរើសកាលបរិច្ឆេទច្រើន
Previous month|ខែមុន
Next month|ខែក្រោយ
Selected dates|កាលបរិច្ឆេទដែលបានជ្រើសរើស
Select at least one working day|សូមជ្រើសរើសយ៉ាងហោចណាស់មួយថ្ងៃធ្វើការ
Sick Leave may be requested for past dates in the current year.|អាចស្នើសុំច្បាប់ឈឺសម្រាប់កាលបរិច្ឆេទកន្លងមកក្នុងឆ្នាំនេះបាន
Start|ចាប់ផ្តើម
End|បញ្ចប់
Full day|ពេញថ្ងៃ
Half day|កន្លះថ្ងៃ
Hourly|តាមម៉ោង
Reason|មូលហេតុ
Submit request|ដាក់សំណើ
Cancel|បោះបង់
Close|បិទ
Save|រក្សាទុក
Confirm|បញ្ជាក់
Continue|បន្ត
Done|រួចរាល់
Approve|អនុម័ត
Reject|បដិសេធ
Return|បញ្ជូនត្រឡប់
Withdraw|ដកសំណើ
Delegate|ផ្ទេរ
Reassign|ចាត់តាំងឡើងវិញ
Escalate|បញ្ជូនទៅថ្នាក់លើ
Resubmit|ដាក់ស្នើម្ដងទៀត
Reviewer|អ្នកពិនិត្យ
Request details|ព័ត៌មានសំណើ
Approval workflow|លំហូរអនុម័ត
No records yet|មិនទាន់មានទិន្នន័យ
Mark all as read|សម្គាល់ថាបានអាន
Appearance|រូបរាង
Language|ភាសា
Light|ភ្លឺ
Dark|ងងឹត
System|តាមប្រព័ន្ធ
Mute notifications|បិទការជូនដំណឹង
Change password|ប្តូរពាក្យសម្ងាត់
Current password|ពាក្យសម្ងាត់បច្ចុប្បន្ន
New password|ពាក្យសម្ងាត់ថ្មី
Sign in|ចូលគណនី
Password|ពាក្យសម្ងាត់
Email|អ៊ីមែល
Employee|បុគ្គលិក
Employees|បុគ្គលិក
Organization|អង្គភាព
Policies|គោលការណ៍
Reports|របាយការណ៍
Audit log|កំណត់ត្រាសវនកម្ម
QR terminal|ម៉ាស៊ីន QR
QR Code|កូដ QR
Terminal QR|កូដ QR ស្ថានីយ
Save QR|រក្សាទុក QR
Print QR|បោះពុម្ព QR
Department|នាយកដ្ឋាន
Name|ឈ្មោះ
Role|តួនាទី
Position|តួនាទីការងារ
Group|ក្រុម
Unit Manager|ប្រធានអង្គភាព
Manager|អ្នកគ្រប់គ្រង
Division Head|ប្រធានផ្នែក
CEO|នាយកប្រតិបត្តិ
Active|សកម្ម
Terminal|ម៉ាស៊ីន
Site|ទីតាំង
Working days|ថ្ងៃធ្វើការ
Holidays|ថ្ងៃឈប់សម្រាក
New|បន្ថែម
Days per year|ថ្ងៃក្នុងមួយឆ្នាំ
All|ទាំងអស់
Export CSV|ទាញយក CSV
Approved days|ថ្ងៃបានអនុម័ត
Check-ins|ចំនួនវត្តមាន
Show QR|បង្ហាញ QR
Point your camera at the terminal code|តម្រង់កាមេរ៉ាទៅកូដ QR
Camera unavailable|មិនអាចប្រើកាមេរ៉ា
Scan from image|ស្កេនពីរូបភាព
Menu|ម៉ឺនុយ
Try again|ព្យាយាមម្ដងទៀត
Switch demo role|ប្តូរគណនីសាកល្បង
Leave & Attendance|ច្បាប់ និង វត្តមាន
Next|បន្ទាប់
Previous|មុន
Invalid input|ទិន្នន័យមិនត្រឹមត្រូវ
Search|ស្វែងរក
Select|ជ្រើសរើស
Invalid or replaced QR|កូដ QR មិនត្រឹមត្រូវ ឬត្រូវបានជំនួស
No working days|គ្មានថ្ងៃធ្វើការ
Overlapping request|សំណើជាន់ថ្ងៃគ្នា
Insufficient balance|សមតុល្យមិនគ្រប់គ្រាន់
Unauthorized|មិនមានសិទ្ធិ
HR Manager|ប្រធានធនធានមនុស្ស
HR Department Head|ប្រធាននាយកដ្ឋានធនធានមនុស្ស
Enabled|បានបើក
Disabled|បានបិទ
Department Head|ប្រធាននាយកដ្ឋាន
HR Officer|មន្ត្រីធនធានមនុស្ស
Attendance Officer|មន្ត្រីវត្តមាន
System Administrator|អ្នកគ្រប់គ្រងប្រព័ន្ធ
Executive|នាយកប្រតិបត្តិ
Auditor|សវនករ
History|ប្រវត្តិ
Balances|សមតុល្យ
Leave requests|សំណើច្បាប់
Loading|កំពុងទាញយក
Date|ថ្ងៃ
Action|សកម្មភាព
Visit history|មើលប្រវត្តិ
At least 12 characters|យ៉ាងតិច ១២ តួអក្សរ
Add holiday|បន្ថែមថ្ងៃឈប់សម្រាក
Remove|ដកចេញ
Add step|បន្ថែមដំណាក់កាល
optional|មិនចាំបាច់
No QR detected|រកមិនឃើញ QR
View history|មើលប្រវត្តិ
Calendar dates|កាលបរិច្ឆេទប្រតិទិន
Scan QR code|ស្កេនកូដ QR
Organizations|អង្គភាព
Create organization|បង្កើតអង្គភាព
Edit organization|កែប្រែអង្គភាព
Organization name|ឈ្មោះអង្គភាព
Organization logo|រូបសញ្ញាអង្គភាព
Initial System Administrator|អ្នកគ្រប់គ្រងប្រព័ន្ធដំបូង
Administrator name|ឈ្មោះអ្នកគ្រប់គ្រង
Administrator email|អ៊ីមែលអ្នកគ្រប់គ្រង
Temporary password (12+ characters)|ពាក្យសម្ងាត់បណ្ដោះអាសន្ន (យ៉ាងតិច ១២ តួអក្សរ)
First branch and work unit|សាខា និងអង្គភាពការងារដំបូង
Platform organization directory and access status|បញ្ជីអង្គភាព និងស្ថានភាពចូលប្រើរបស់វេទិកា
Organization disabled|អង្គភាពត្រូវបានបិទ
You can view existing records, but new leave and attendance activity is paused.|អ្នកអាចមើលកំណត់ត្រាដែលមាន ប៉ុន្តែការស្នើសុំច្បាប់ និងវត្តមានថ្មីត្រូវបានផ្អាក
Branch attendance QR|QR វត្តមានតាមសាខា
Generate QR|បង្កើត QR
Generate new QR|បង្កើត QR ថ្មី
Save as image|រក្សាទុកជារូបភាព
Generating…|កំពុងបង្កើត…
The organization is paused; new attendance scans are disabled.|អង្គភាពត្រូវបានផ្អាក ហើយការស្កេនវត្តមានថ្មីត្រូវបានបិទ
Only your System Administrator can generate branch attendance QR codes. Everyone can scan them from Attendance.|មានតែអ្នកគ្រប់គ្រងប្រព័ន្ធប៉ុណ្ណោះដែលអាចបង្កើត QR វត្តមានតាមសាខា។ មនុស្សគ្រប់គ្នាអាចស្កេនតាមទំព័រវត្តមាន
This QR stays active and unchanged until you generate another for this branch.|QR នេះនៅដំណើរការ និងនៅដដែលរហូតដល់អ្នកបង្កើត QR ថ្មីសម្រាប់សាខានេះ`
  .split("\n")
  .map((x) => x.split("|"));
export const i18n = createI18n({
  legacy: false,
  locale: localStorage.getItem("locale") || "en",
  fallbackLocale: "en",
  missingWarn: false,
  fallbackWarn: false,
  messages: {
    en: Object.fromEntries(dict.map(([k]) => [k, k])),
    km: Object.fromEntries(dict),
  },
});
