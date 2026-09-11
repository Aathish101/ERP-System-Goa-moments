import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./business.css";

type Lead = {
  id: number;
  name: string;
  company: string;
  phone: string;
  source: string;
  stage: string;
  value: number;
  owner: string;
  nextFollowup: string;
};

type Employee = {
  id: number;
  name: string;
  role: string;
  department: string;
  phone: string;
  status: string;
};

type Followup = {
  id: number;
  company: string;
  contact: string;
  date: string;
  type: string;
  status: string;
  owner: string;
};

type Meeting = {
  id: number;
  company: string;
  contact: string;
  date: string;
  time: string;
  type: string;
  status: string;
};

type Deal = {
  id: number;
  company: string;
  value: number;
  stage: string;
  probability: number;
  closeDate: string;
  owner: string;
};

const initialLeads: Lead[] = [
  {
    id: 1,
    name: "Arun Kumar",
    company: "Sunset Bay Resort",
    phone: "+91 98765 43210",
    source: "Website",
    stage: "New",
    value: 85000,
    owner: "Aathish",
    nextFollowup: "10 Sep 2026",
  },
  {
    id: 2,
    name: "Priya Menon",
    company: "Goa Pearl Restaurant",
    phone: "+91 98452 11820",
    source: "Referral",
    stage: "Contacted",
    value: 55000,
    owner: "Natchathra",
    nextFollowup: "11 Sep 2026",
  },
  {
    id: 3,
    name: "Rahul Shah",
    company: "Palm Cove Hotel",
    phone: "+91 99887 22331",
    source: "Instagram",
    stage: "Meeting",
    value: 125000,
    owner: "Aathish",
    nextFollowup: "12 Sep 2026",
  },
  {
    id: 4,
    name: "Meera Joshi",
    company: "Coastal Cafe",
    phone: "+91 90031 65472",
    source: "Partner Referral",
    stage: "Proposal",
    value: 72000,
    owner: "Nagalakshmi",
    nextFollowup: "13 Sep 2026",
  },
  {
    id: 5,
    name: "Vikram Singh",
    company: "Blue Horizon Villas",
    phone: "+91 98844 21009",
    source: "Cold Outreach",
    stage: "Negotiation",
    value: 180000,
    owner: "Aathish",
    nextFollowup: "15 Sep 2026",
  },
];

const employees: Employee[] = [
  {
    id: 1,
    name: "Aathish",
    role: "Business Development Head",
    department: "Business Development",
    phone: "+91 98765 43210",
    status: "Active",
  },
  {
    id: 2,
    name: "Natchathra",
    role: "Business Development Executive",
    department: "Business Development",
    phone: "+91 98452 11820",
    status: "Active",
  },
  {
    id: 3,
    name: "Nagalakshmi",
    role: "Business Development Executive",
    department: "Business Development",
    phone: "+91 90031 65472",
    status: "Active",
  },
  {
    id: 4,
    name: "Srimathi",
    role: "Business Development Executive",
    department: "Business Development",
    phone: "+91 98844 21009",
    status: "Active",
  },
];

const initialFollowups: Followup[] = [
  {
    id: 1,
    company: "Sunset Bay Resort",
    contact: "Arun Kumar",
    date: "10 Sep 2026",
    type: "Call",
    status: "Due Today",
    owner: "Aathish",
  },
  {
    id: 2,
    company: "Goa Pearl Restaurant",
    contact: "Priya Menon",
    date: "11 Sep 2026",
    type: "WhatsApp",
    status: "Upcoming",
    owner: "Natchathra",
  },
  {
    id: 3,
    company: "Palm Cove Hotel",
    contact: "Rahul Shah",
    date: "12 Sep 2026",
    type: "Meeting",
    status: "Upcoming",
    owner: "Aathish",
  },
  {
    id: 4,
    company: "Coastal Cafe",
    contact: "Meera Joshi",
    date: "13 Sep 2026",
    type: "Email",
    status: "Upcoming",
    owner: "Nagalakshmi",
  },
];

const meetings: Meeting[] = [
  {
    id: 1,
    company: "Palm Cove Hotel",
    contact: "Rahul Shah",
    date: "12 Sep 2026",
    time: "11:00 AM",
    type: "Partnership Demo",
    status: "Scheduled",
  },
  {
    id: 2,
    company: "Blue Horizon Villas",
    contact: "Vikram Singh",
    date: "15 Sep 2026",
    time: "3:30 PM",
    type: "Negotiation",
    status: "Scheduled",
  },
  {
    id: 3,
    company: "Coastal Cafe",
    contact: "Meera Joshi",
    date: "16 Sep 2026",
    time: "12:30 PM",
    type: "Proposal Review",
    status: "Scheduled",
  },
];

const deals: Deal[] = [
  {
    id: 1,
    company: "Blue Horizon Villas",
    value: 180000,
    stage: "Negotiation",
    probability: 75,
    closeDate: "20 Sep 2026",
    owner: "Aathish",
  },
  {
    id: 2,
    company: "Palm Cove Hotel",
    value: 125000,
    stage: "Proposal",
    probability: 60,
    closeDate: "18 Sep 2026",
    owner: "Aathish",
  },
  {
    id: 3,
    company: "Coastal Cafe",
    value: 72000,
    stage: "Proposal",
    probability: 55,
    closeDate: "22 Sep 2026",
    owner: "Nagalakshmi",
  },
  {
    id: 4,
    company: "Goa Pearl Restaurant",
    value: 55000,
    stage: "Contacted",
    probability: 30,
    closeDate: "28 Sep 2026",
    owner: "Natchathra",
  },
];

const money = (n: number) =>
  "₹" + n.toLocaleString("en-IN");

const icons: Record<string, string> = {
  dashboard: "⌂",
  community: "♢",
  merchant: "▣",
  followups: "↻",
  meetings: "▤",
  deals: "◇",
  pipeline: "⇢",
  reports: "▥",
  menu: "☰",
};

function App() {
  const [page, setPage] = useState("Dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [leads, setLeads] = useState(initialLeads);
  const [search, setSearch] = useState("");

  const [modal, setModal] = useState<
    "lead" | "followup" | "meeting" | "deal" | null
  >(null);

  const [toast, setToast] = useState("");

  const notify = (message: string) => {
    setToast(message);

    setTimeout(() => {
      setToast("");
    }, 2200);
  };

  const filteredLeads = useMemo(
    () =>
      leads.filter((lead) =>
        `${lead.name} ${lead.company} ${lead.stage}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [leads, search]
  );

  const nav = [
    ["Dashboard", "dashboard"],
    ["Community", "community"],
    ["Merchant / Business Management", "merchant"],
    ["Follow-ups", "followups"],
    ["Meetings", "meetings"],
    ["Deals / Agreements", "deals"],
    ["Sales Pipeline", "pipeline"],
    ["Business Reports", "reports"],
  ];

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside
        className={
          collapsed ? "sidebar collapsed" : "sidebar"
        }
      >
        <div className="brand">
          <div className="brandMark">GM</div>

          {!collapsed && (
            <div>
              <b>GOA MOMENTS</b>
              <span>ERP</span>
            </div>
          )}
        </div>

        <div className="sectionTitle">
          {!collapsed && "BUSINESS DEVELOPMENT"}
        </div>

        <div className="nav">
          {nav.map(([label, icon]) => (
            <button
              key={label}
              className={
                page === label ? "active" : ""
              }
              onClick={() => setPage(label)}
            >
              <span className="navIcon">
                {icons[icon]}
              </span>

              {!collapsed && (
                <span>{label}</span>
              )}
            </button>
          ))}
        </div>

        <div className="sideBottom">
          {!collapsed && (
            <>
              <div className="role">
                BUSINESS DEVELOPMENT
              </div>

              <small>
                Frontend demo mode
              </small>
            </>
          )}
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <section className="content">

        {/* TOP BAR */}
        <header className="topbar">

          <button
            className="hamb"
            onClick={() =>
              setCollapsed(!collapsed)
            }
          >
            {icons.menu}
          </button>

          <div className="crumb">
            <span>BUSINESS DEVELOPMENT</span>
            <b>{page}</b>
          </div>

          <div className="topRight">
            <span className="live">
              <i />
              Frontend
            </span>

            <div className="avatar">
              AA
            </div>

            <div className="profile">
              <b>Aathish</b>
              <small>
                Business Development Head
              </small>
            </div>
          </div>
        </header>

        <main>

          {page === "Dashboard" && (
            <Dashboard
              setPage={setPage}
              setModal={setModal}
            />
          )}

          {page === "Community" && (
            <Community
              leads={filteredLeads}
              search={search}
              setSearch={setSearch}
              setModal={setModal}
            />
          )}

          {page ===
            "Merchant / Business Management" && (
            <Merchant notify={notify} />
          )}

          {page === "Follow-ups" && (
            <Followups
              setModal={setModal}
              notify={notify}
            />
          )}

          {page === "Meetings" && (
            <Meetings
              setModal={setModal}
              notify={notify}
            />
          )}

          {page === "Deals / Agreements" && (
            <Deals notify={notify} />
          )}

          {page === "Sales Pipeline" && (
            <Pipeline deals={deals} />
          )}

          {page === "Business Reports" && (
            <Reports />
          )}

        </main>
      </section>

      {/* MODAL */}
      {modal && (
        <Modal
          type={modal}
          close={() => setModal(null)}
          notify={notify}
          addLead={(lead) =>
            setLeads((current) => [
              ...current,
              lead,
            ])
          }
        />
      )}

      {/* TOAST */}
      {toast && (
        <div className="toast">
          ✓ {toast}
        </div>
      )}
    </div>
  );
}


/* =========================================================
   PAGE HEADER
========================================================= */

function PageHead({
  title,
  desc,
  action,
  children,
}: {
  title: string;
  desc: string;
  action?: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="pageHead">

      <div>
        <h1>{title}</h1>
        <p>{desc}</p>
      </div>

      <div className="headActions">
        {children}

        {action && (
          <button
            className="primary"
            onClick={action}
          >
            ＋ Add New
          </button>
        )}
      </div>

    </div>
  );
}


/* =========================================================
   DASHBOARD
========================================================= */

function Dashboard({
  setPage,
  setModal,
}: {
  setPage: (x: string) => void;
  setModal: (x: any) => void;
}) {
  const cards = [
    [
      "Total Leads",
      "248",
      "↑ 18.4%",
      "this month",
      "blue",
    ],
    [
      "New Leads",
      "42",
      "↑ 12.8%",
      "this month",
      "purple",
    ],
    [
      "Follow-ups Today",
      "16",
      "8 due now",
      "priority",
      "orange",
    ],
    [
      "Closed Deals",
      "12",
      money(845000),
      "this month",
      "green",
    ],
  ];

  return (
    <div>

      <PageHead
        title="Business Development Dashboard"
        desc="New business, leads, partnerships and sales growth."
        action={() => setModal("lead")}
      />

      {/* STAT CARDS */}
      <div className="cards">

        {cards.map(
          ([title, number, change, period, className]) => (
            <div
              className="card"
              key={title}
            >
              <div
                className={
                  "cardIcon " + className
                }
              >
                {title === "Total Leads"
                  ? "♢"
                  : title === "New Leads"
                  ? "＋"
                  : title ===
                    "Follow-ups Today"
                  ? "↻"
                  : "✓"}
              </div>

              <div>
                <span>{title}</span>
                <strong>{number}</strong>
                <small>
                  {change} · {period}
                </small>
              </div>
            </div>
          )
        )}

      </div>

      {/* TWO MAIN PANELS */}
      <div className="grid2">

        {/* PIPELINE */}
        <div className="panel">

          <div className="panelHead">

            <div>
              <h3>Sales Pipeline</h3>
              <p>
                Current lead and deal movement
              </p>
            </div>

            <button
              className="link"
              onClick={() =>
                setPage("Sales Pipeline")
              }
            >
              View Pipeline →
            </button>

          </div>

          <div className="pipelineMini">

            {[
              ["New", 42, 120000],
              ["Contacted", 35, 240000],
              ["Meeting", 21, 310000],
              ["Proposal", 14, 455000],
              ["Negotiation", 8, 360000],
            ].map(([stage, number, value]) => (

              <div
                className="pipeRow"
                key={stage}
              >
                <span>{stage}</span>

                <div className="bar">
                  <i
                    style={{
                      width:
                        `${Number(number) * 2}%`,
                    }}
                  />
                </div>

                <b>{number}</b>

                <em>
                  {money(Number(value))}
                </em>
              </div>

            ))}

          </div>

        </div>


        {/* FOLLOW UPS */}
        <div className="panel">

          <div className="panelHead">

            <div>
              <h3>Follow-ups Today</h3>
              <p>
                Priority conversations
              </p>
            </div>

            <button
              className="link"
              onClick={() =>
                setPage("Follow-ups")
              }
            >
              View all →
            </button>

          </div>

          {initialFollowups
            .slice(0, 4)
            .map((followup) => (

              <div
                className="listRow"
                key={followup.id}
              >

                <div className="miniAvatar">
                  {followup.company
                    .slice(0, 2)
                    .toUpperCase()}
                </div>

                <div>
                  <b>{followup.company}</b>

                  <small>
                    {followup.contact} ·{" "}
                    {followup.type}
                  </small>
                </div>

                <span
                  className={
                    followup.status ===
                    "Due Today"
                      ? "badge orange"
                      : "badge"
                  }
                >
                  {followup.status}
                </span>

              </div>

            ))}

        </div>

      </div>


      {/* THREE PANELS */}
      <div className="grid3">

        {/* MEETINGS */}
        <div className="panel">

          <h3>Upcoming Meetings</h3>

          {meetings.map((meeting) => (

            <div
              className="compact"
              key={meeting.id}
            >
              <b>{meeting.company}</b>

              <span>
                {meeting.date} ·{" "}
                {meeting.time}
              </span>

              <small>
                {meeting.type}
              </small>
            </div>

          ))}

        </div>


        {/* OPPORTUNITIES */}
        <div className="panel">

          <h3>Top Opportunities</h3>

          {deals
            .slice(0, 3)
            .map((deal) => (

              <div
                className="compact"
                key={deal.id}
              >
                <b>{deal.company}</b>

                <span>
                  {money(deal.value)}
                </span>

                <small>
                  {deal.stage} ·{" "}
                  {deal.probability}%
                  probability
                </small>
              </div>

            ))}

        </div>


        {/* QUICK ACTIONS */}
        <div className="panel">

          <h3>Quick Actions</h3>

          <div className="quick">

            <button
              onClick={() =>
                setModal("lead")
              }
            >
              ＋ New Lead
            </button>

            <button
              onClick={() =>
                setModal("followup")
              }
            >
              ↻ Schedule Follow-up
            </button>

            <button
              onClick={() =>
                setModal("meeting")
              }
            >
              ▤ Book Meeting
            </button>

            <button
              onClick={() =>
                setModal("deal")
              }
            >
              ◇ Create Deal
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}


/* =========================================================
   COMMUNITY
========================================================= */

function Community({
  leads,
  search,
  setSearch,
  setModal,
}: {
  leads: Lead[];
  search: string;
  setSearch: (x: string) => void;
  setModal: (x: any) => void;
}) {
  const [
    communityTab,
    setCommunityTab,
  ] = useState<"Lead" | "Employee">(
    "Lead"
  );

  return (
    <div>

      <PageHead
        title="Community"
        desc="Manage business leads and employees within the Business Development community."
        action={
          communityTab === "Lead"
            ? () => setModal("lead")
            : undefined
        }
      />

      {/* COMMUNITY TABS */}
      <div className="communityTabs">

        <button
          className={
            communityTab === "Lead"
              ? "communityTab active"
              : "communityTab"
          }
          onClick={() =>
            setCommunityTab("Lead")
          }
        >
          <span>♢</span>
          Lead
        </button>

        <button
          className={
            communityTab === "Employee"
              ? "communityTab active"
              : "communityTab"
          }
          onClick={() =>
            setCommunityTab("Employee")
          }
        >
          <span>♙</span>
          Employee
        </button>

      </div>


      {/* LEAD TAB */}
      {communityTab === "Lead" && (
        <>

          <div className="toolbar">

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search leads, companies or stage..."
            />

            <select>
              <option>
                All Sources
              </option>

              <option>Website</option>
              <option>Referral</option>
              <option>Instagram</option>
              <option>
                Partner Referral
              </option>
              <option>
                Cold Outreach
              </option>
            </select>

            <select>
              <option>
                All Stages
              </option>

              <option>New</option>
              <option>Contacted</option>
              <option>Meeting</option>
              <option>Proposal</option>
              <option>Negotiation</option>
            </select>

          </div>


          <div className="panel tableWrap">

            <table>

              <thead>

                <tr>
                  <th>Lead / Contact</th>
                  <th>Company</th>
                  <th>Phone</th>
                  <th>Source</th>
                  <th>Stage</th>
                  <th>Deal Value</th>
                  <th>Owner</th>
                  <th>Next Follow-up</th>
                </tr>

              </thead>

              <tbody>

                {leads.map((lead) => (

                  <tr key={lead.id}>

                    <td>
                      <b>{lead.name}</b>
                    </td>

                    <td>
                      {lead.company}
                    </td>

                    <td>
                      {lead.phone}
                    </td>

                    <td>
                      {lead.source}
                    </td>

                    <td>
                      <span className="stage">
                        {lead.stage}
                      </span>
                    </td>

                    <td>
                      <b>
                        {money(lead.value)}
                      </b>
                    </td>

                    <td>
                      {lead.owner}
                    </td>

                    <td>
                      {lead.nextFollowup}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </>
      )}


      {/* EMPLOYEE TAB */}
      {communityTab === "Employee" && (

        <div className="panel tableWrap">

          <table>

            <thead>

              <tr>
                <th>Employee</th>
                <th>Role</th>
                <th>Department</th>
                <th>Phone</th>
                <th>Status</th>
              </tr>

            </thead>

            <tbody>

              {employees.map((employee) => (

                <tr key={employee.id}>

                  <td>
                    <b>
                      {employee.name}
                    </b>
                  </td>

                  <td>
                    {employee.role}
                  </td>

                  <td>
                    {employee.department}
                  </td>

                  <td>
                    {employee.phone}
                  </td>

                  <td>
                    <span className="badge greenBadge">
                      {employee.status}
                    </span>
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}

    </div>
  );
}


/* =========================================================
   MERCHANT / BUSINESS MANAGEMENT
========================================================= */

function Merchant({
  notify,
}: {
  notify: (s: string) => void;
}) {
  const businesses = [
    [
      "Sunset Bay Resort",
      "Hotel",
      "North Goa",
      "Active",
      "₹85K",
    ],
    [
      "Goa Pearl Restaurant",
      "Restaurant",
      "Panaji",
      "Prospect",
      "₹55K",
    ],
    [
      "Palm Cove Hotel",
      "Hotel",
      "Candolim",
      "Active",
      "₹125K",
    ],
    [
      "Coastal Cafe",
      "Cafe",
      "Calangute",
      "Prospect",
      "₹72K",
    ],
    [
      "Blue Horizon Villas",
      "Villa",
      "Baga",
      "Negotiation",
      "₹180K",
    ],
  ];

  return (
    <div>

      <PageHead
        title="Merchant / Business Management"
        desc="Manage prospective and existing businesses."
        action={() =>
          notify(
            "Business form opened in frontend demo"
          )
        }
      />

      <div className="cards four">

        <div className="card">
          <div className="cardIcon blue">
            ▣
          </div>

          <div>
            <span>Total Businesses</span>
            <strong>86</strong>
            <small>Across Goa</small>
          </div>
        </div>

        <div className="card">
          <div className="cardIcon green">
            ✓
          </div>

          <div>
            <span>Active Prospects</span>
            <strong>31</strong>
            <small>In discussion</small>
          </div>
        </div>

        <div className="card">
          <div className="cardIcon purple">
            ♢
          </div>

          <div>
            <span>Partner Candidates</span>
            <strong>18</strong>
            <small>Qualified</small>
          </div>
        </div>

        <div className="card">
          <div className="cardIcon orange">
            ↻
          </div>

          <div>
            <span>Need Follow-up</span>
            <strong>12</strong>
            <small>This week</small>
          </div>
        </div>

      </div>


      <div className="panel tableWrap">

        <table>

          <thead>

            <tr>
              <th>Business</th>
              <th>Type</th>
              <th>Location</th>
              <th>Status</th>
              <th>Opportunity</th>
              <th>Action</th>
            </tr>

          </thead>

          <tbody>

            {businesses.map((business) => (

              <tr key={business[0]}>

                <td>
                  <b>{business[0]}</b>
                </td>

                <td>{business[1]}</td>

                <td>{business[2]}</td>

                <td>
                  <span className="stage">
                    {business[3]}
                  </span>
                </td>

                <td>{business[4]}</td>

                <td>
                  <button
                    className="smallBtn"
                    onClick={() =>
                      notify(
                        "Business details opened"
                      )
                    }
                  >
                    View
                  </button>
                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}


/* =========================================================
   FOLLOW UPS
========================================================= */

function Followups({
  setModal,
  notify,
}: {
  setModal: (x: any) => void;
  notify: (s: string) => void;
}) {
  return (
    <div>

      <PageHead
        title="Follow-ups"
        desc="Track calls, WhatsApp messages, emails and community conversations."
        action={() => setModal("followup")}
      />

      <div className="filterCards">

        <div>
          <b>16</b>
          <span>Due Today</span>
        </div>

        <div>
          <b>24</b>
          <span>Upcoming</span>
        </div>

        <div>
          <b>7</b>
          <span>Overdue</span>
        </div>

        <div>
          <b>38</b>
          <span>Completed</span>
        </div>

      </div>


      <div className="panel tableWrap">

        <table>

          <thead>

            <tr>
              <th>Community / Company</th>
              <th>Contact Person</th>
              <th>Follow-up Type</th>
              <th>Scheduled Date</th>
              <th>Assigned Employee</th>
              <th>Status</th>
              <th>Action</th>
            </tr>

          </thead>

          <tbody>

            {initialFollowups.map(
              (followup) => (

                <tr key={followup.id}>

                  <td>
                    <b>
                      {followup.company}
                    </b>
                  </td>

                  <td>
                    {followup.contact}
                  </td>

                  <td>
                    <span className="stage">
                      {followup.type}
                    </span>
                  </td>

                  <td>
                    {followup.date}
                  </td>

                  <td>
                    {followup.owner}
                  </td>

                  <td>

                    <span
                      className={
                        "badge " +
                        (followup.status ===
                        "Due Today"
                          ? "orange"
                          : "")
                      }
                    >
                      {followup.status}
                    </span>

                  </td>

                  <td>

                    <button
                      className="smallBtn"
                      onClick={() =>
                        notify(
                          "Follow-up marked complete"
                        )
                      }
                    >
                      Complete
                    </button>

                  </td>

                </tr>

              )
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}


/* =========================================================
   MEETINGS
========================================================= */

function Meetings({
  setModal,
  notify,
}: {
  setModal: (x: any) => void;
  notify: (s: string) => void;
}) {
  return (
    <div>

      <PageHead
        title="Meetings"
        desc="Plan partnership meetings, demos and negotiations."
        action={() => setModal("meeting")}
      />

      <div className="meetingGrid">

        {meetings.map((meeting) => (

          <div
            className="meetingCard"
            key={meeting.id}
          >

            <div className="dateBox">
              <b>
                {meeting.date.split(" ")[0]}
              </b>

              <span>
                {meeting.date
                  .split(" ")[1]
                  ?.slice(0, 3)}
              </span>
            </div>

            <div>

              <h3>
                {meeting.company}
              </h3>

              <p>
                {meeting.contact}
              </p>

              <b>
                {meeting.time}
              </b>

              <small>
                {meeting.type}
              </small>

            </div>

            <span className="badge">
              {meeting.status}
            </span>

            <button
              onClick={() =>
                notify(
                  "Meeting details opened"
                )
              }
            >
              •••
            </button>

          </div>

        ))}

      </div>

    </div>
  );
}


/* =========================================================
   DEALS
========================================================= */

function Deals({
  notify,
}: {
  notify: (s: string) => void;
}) {
  return (
    <div>

      <PageHead
        title="Deals / Agreements"
        desc="Manage commercial discussions and partnership agreements."
      />

      <div className="cards four">

        <div className="card">
          <div className="cardIcon green">
            ✓
          </div>

          <div>
            <span>Open Deals</span>
            <strong>8</strong>
            <small>
              {money(642000)} value
            </small>
          </div>
        </div>

        <div className="card">
          <div className="cardIcon purple">
            ◇
          </div>

          <div>
            <span>In Negotiation</span>
            <strong>3</strong>
            <small>
              {money(425000)}
            </small>
          </div>
        </div>

        <div className="card">
          <div className="cardIcon blue">
            ▣
          </div>

          <div>
            <span>Agreements Sent</span>
            <strong>5</strong>
            <small>
              2 awaiting signature
            </small>
          </div>
        </div>

        <div className="card">
          <div className="cardIcon orange">
            ✓
          </div>

          <div>
            <span>Closed This Month</span>
            <strong>12</strong>
            <small>
              {money(845000)}
            </small>
          </div>
        </div>

      </div>


      <div className="panel tableWrap">

        <table>

          <thead>

            <tr>
              <th>Company</th>
              <th>Value</th>
              <th>Stage</th>
              <th>Probability</th>
              <th>Expected Close</th>
              <th>Owner</th>
              <th></th>
            </tr>

          </thead>

          <tbody>

            {deals.map((deal) => (

              <tr key={deal.id}>

                <td>
                  <b>{deal.company}</b>
                </td>

                <td>
                  {money(deal.value)}
                </td>

                <td>
                  <span className="stage">
                    {deal.stage}
                  </span>
                </td>

                <td>

                  <div className="progress">
                    <i
                      style={{
                        width:
                          deal.probability +
                          "%",
                      }}
                    />
                  </div>

                  <small>
                    {deal.probability}%
                  </small>

                </td>

                <td>
                  {deal.closeDate}
                </td>

                <td>
                  {deal.owner}
                </td>

                <td>

                  <button
                    className="smallBtn"
                    onClick={() =>
                      notify("Deal opened")
                    }
                  >
                    View
                  </button>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}


/* =========================================================
   SALES PIPELINE
========================================================= */

function Pipeline({
  deals,
}: {
  deals: Deal[];
}) {
  const stages = [
    "New",
    "Contacted",
    "Meeting",
    "Proposal",
    "Negotiation",
  ];

  return (
    <div>

      <PageHead
        title="Sales Pipeline"
        desc="Visual view of leads moving towards partnership closure."
      />

      <div className="kanban">

        {stages.map((stage) => (

          <div
            className="kanbanCol"
            key={stage}
          >

            <div className="kanbanHead">

              <b>{stage}</b>

              <span>
                {deals.filter(
                  (deal) =>
                    deal.stage === stage
                ).length + 2}
              </span>

            </div>


            {(stage === "New"
              ? initialLeads.slice(0, 2)
              : deals.filter(
                  (deal) =>
                    deal.stage === stage
                )
            ).map((item: any) => (

              <div
                className="dealCard"
                key={item.id}
              >

                <span className="dots">
                  •••
                </span>

                <b>{item.company}</b>

                <small>
                  {item.name ||
                    item.owner}
                </small>

                <strong>
                  {money(item.value)}
                </strong>

                <div className="progress">

                  <i
                    style={{
                      width:
                        (item.probability ||
                          35) + "%",
                    }}
                  />

                </div>

                <small>
                  {item.probability ||
                    35}
                  % probability
                </small>

              </div>

            ))}

          </div>

        ))}

      </div>

    </div>
  );
}


/* =========================================================
   BUSINESS REPORTS
========================================================= */

function Reports() {
  return (
    <div>

      <PageHead
        title="Business Reports"
        desc="Sales performance, lead conversion and partnership analytics."
      />

      <div className="reportGrid">

        {/* LEAD CONVERSION */}
        <div className="panel chart">

          <h3>Lead Conversion</h3>

          <p>
            Monthly lead movement
          </p>

          <div className="bars">

            {[
              38,
              52,
              45,
              68,
              61,
              82,
              74,
              92,
            ].map((value, index) => (

              <div key={index}>

                <i
                  style={{
                    height:
                      value + "%",
                  }}
                />

                <span>
                  {
                    [
                      "Feb",
                      "Mar",
                      "Apr",
                      "May",
                      "Jun",
                      "Jul",
                      "Aug",
                      "Sep",
                    ][index]
                  }
                </span>

              </div>

            ))}

          </div>

        </div>


        {/* PERFORMANCE */}
        <div className="panel">

          <h3>
            Performance Summary
          </h3>

          <div className="metric">
            <span>
              Lead → Meeting
            </span>
            <b>42%</b>
          </div>

          <div className="metric">
            <span>
              Meeting → Proposal
            </span>
            <b>67%</b>
          </div>

          <div className="metric">
            <span>
              Proposal → Deal
            </span>
            <b>54%</b>
          </div>

          <div className="metric">
            <span>
              Overall Conversion
            </span>
            <b>18.6%</b>
          </div>

        </div>


        {/* REVENUE SOURCE */}
        <div className="panel">

          <h3>
            Revenue by Source
          </h3>

          {[
            ["Partner Referral", 38],
            ["Website", 27],
            ["Instagram", 19],
            ["Cold Outreach", 16],
          ].map(([source, percentage]) => (

            <div
              className="source"
              key={source}
            >

              <div>
                <span>{source}</span>
                <b>{percentage}%</b>
              </div>

              <div className="progress">

                <i
                  style={{
                    width:
                      percentage + "%",
                  }}
                />

              </div>

            </div>

          ))}

        </div>


        {/* TEAM */}
        <div className="panel">

          <h3>
            Business Development Team
          </h3>

          {[
            ["Aathish", "₹485K", 12],
            ["Natchathra", "₹210K", 7],
            ["Nagalakshmi", "₹150K", 5],
            ["Srimathi", "₹98K", 4],
          ].map((member) => (

            <div
              className="teamRow"
              key={member[0]}
            >

              <div className="miniAvatar">
                {String(member[0])
                  .slice(0, 2)
                  .toUpperCase()}
              </div>

              <div>
                <b>{member[0]}</b>

                <small>
                  {member[2]} active
                  opportunities
                </small>
              </div>

              <strong>
                {member[1]}
              </strong>

            </div>

          ))}

        </div>

      </div>

    </div>
  );
}


/* =========================================================
   MODAL
========================================================= */

function Modal({
  type,
  close,
  notify,
  addLead,
}: {
  type: string;
  close: () => void;
  notify: (s: string) => void;
  addLead: (lead: Lead) => void;
}) {
  const [name, setName] =
    useState("");

  const [company, setCompany] =
    useState("");

  const [value, setValue] =
    useState("");

  const title =
    type === "lead"
      ? "New Lead"
      : type === "followup"
      ? "Schedule Follow-up"
      : type === "meeting"
      ? "New Meeting"
      : "Create Deal";

  const save = () => {

    if (type === "lead") {

      addLead({
        id: Date.now(),
        name:
          name || "New Contact",
        company:
          company || "New Business",
        phone:
          "+91 90000 00000",
        source: "Manual",
        stage: "New",
        value:
          Number(value) || 0,
        owner: "Aathish",
        nextFollowup:
          "17 Sep 2026",
      });

      notify("New lead added");

    } else {

      notify(
        title +
          " saved in frontend demo"
      );

    }

    close();
  };

  return (
    <div className="modalBack">

      <div className="modal">

        <button
          className="close"
          onClick={close}
        >
          ×
        </button>

        <h2>{title}</h2>

        <p>
          Frontend-only form.
          No backend connection.
        </p>

        <label>
          Contact / Title

          <input
            value={name}
            onChange={(event) =>
              setName(event.target.value)
            }
            placeholder="Enter name"
          />
        </label>


        <label>
          Business / Company

          <input
            value={company}
            onChange={(event) =>
              setCompany(
                event.target.value
              )
            }
            placeholder="Enter company"
          />
        </label>


        <label>
          Value / Notes

          <input
            value={value}
            onChange={(event) =>
              setValue(
                event.target.value
              )
            }
            placeholder="Optional"
          />
        </label>


        <div className="modalActions">

          <button onClick={close}>
            Cancel
          </button>

          <button
            className="primary"
            onClick={save}
          >
            Save
          </button>

        </div>

      </div>

    </div>
  );
}


createRoot(
  document.getElementById("root")!
).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);