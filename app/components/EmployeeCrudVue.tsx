"use client";

import { useEffect, useRef } from "react";

type EmployeeStatus = "Active" | "Inactive";

type Employee = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  role: string;
  status: EmployeeStatus;
  hireDate: string; // YYYY-MM-DD
};

type EmployeeDraft = Omit<Employee, "id">;

const uid = () => crypto.randomUUID();

const emptyDraft = (): EmployeeDraft => ({
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  department: "",
  role: "",
  status: "Active",
  hireDate: new Date().toISOString().slice(0, 10),
});

export default function EmployeeCrudVue(): React.ReactElement {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    let app: (import("vue").App<Element> | null) = null;
    let cancelled = false;

    (async () => {
      const { computed, createApp, defineComponent, h, ref } = await import(
        "vue"
      );

      if (cancelled) return;

      const Root = defineComponent({
        name: "EmployeeCrud",
        setup() {
          const employees = ref<Employee[]>([
            {
              id: uid(),
              firstName: "Ava",
              lastName: "Johnson",
              email: "ava.johnson@company.com",
              phone: "+1 (555) 013-4490",
              department: "Engineering",
              role: "Frontend Engineer",
              status: "Active",
              hireDate: "2024-03-12",
            },
            {
              id: uid(),
              firstName: "Noah",
              lastName: "Patel",
              email: "noah.patel@company.com",
              phone: "+1 (555) 019-2881",
              department: "People Ops",
              role: "HR Specialist",
              status: "Active",
              hireDate: "2023-10-02",
            },
            {
              id: uid(),
              firstName: "Mia",
              lastName: "Chen",
              email: "mia.chen@company.com",
              phone: "+1 (555) 016-7002",
              department: "Finance",
              role: "Accountant",
              status: "Inactive",
              hireDate: "2022-07-19",
            },
          ]);

          const query = ref("");
          const selectedId = ref<string | null>(employees.value[0]?.id ?? null);
          const panelOpen = ref(true);
          const mode = ref<"create" | "edit">("edit");
          const draft = ref<EmployeeDraft>(emptyDraft());

          const selectedEmployee = computed(() => {
            const id = selectedId.value;
            if (!id) return null;
            return employees.value.find((e) => e.id === id) ?? null;
          });

          const filteredEmployees = computed(() => {
            const q = query.value.trim().toLowerCase();
            if (!q) return employees.value;
            return employees.value.filter((e) => {
              const hay = [
                e.firstName,
                e.lastName,
                e.email,
                e.department,
                e.role,
                e.status,
              ]
                .join(" ")
                .toLowerCase();
              return hay.includes(q);
            });
          });

          const activeCount = computed(
            () => employees.value.filter((e) => e.status === "Active").length
          );

          const startCreate = () => {
            mode.value = "create";
            panelOpen.value = true;
            selectedId.value = null;
            draft.value = emptyDraft();
          };

          const startEdit = (id: string) => {
            const e = employees.value.find((x) => x.id === id);
            if (!e) return;
            mode.value = "edit";
            panelOpen.value = true;
            selectedId.value = id;
            draft.value = {
              firstName: e.firstName,
              lastName: e.lastName,
              email: e.email,
              phone: e.phone,
              department: e.department,
              role: e.role,
              status: e.status,
              hireDate: e.hireDate,
            };
          };

          const cancel = () => {
            panelOpen.value = false;
          };

          const save = () => {
            if (mode.value === "create") {
              const newEmployee: Employee = { id: uid(), ...draft.value };
              employees.value = [newEmployee, ...employees.value];
              selectedId.value = newEmployee.id;
              mode.value = "edit";
              panelOpen.value = true;
              return;
            }

            const id = selectedId.value;
            if (!id) return;

            employees.value = employees.value.map((e) =>
              e.id === id ? { id, ...draft.value } : e
            );
            panelOpen.value = true;
          };

          const remove = (id: string) => {
            const ok = window.confirm(
              "Delete this employee? This cannot be undone."
            );
            if (!ok) return;

            const next = employees.value.filter((e) => e.id !== id);
            employees.value = next;

            if (selectedId.value === id) {
              selectedId.value = next[0]?.id ?? null;
              if (selectedId.value) startEdit(selectedId.value);
              else {
                mode.value = "create";
                draft.value = emptyDraft();
              }
            }
          };

          const Field = (opts: {
            label: string;
            value: string;
            placeholder?: string;
            type?: string;
            onUpdate: (v: string) => void;
          }) =>
            h("label", { class: "block" }, [
              h(
                "div",
                { class: "mb-1 text-xs font-medium text-slate-300" },
                opts.label
              ),
              h("input", {
                class:
                  "w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 " +
                  "placeholder:text-slate-400 shadow-sm outline-none " +
                  "focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-400/20",
                value: opts.value,
                placeholder: opts.placeholder ?? "",
                type: opts.type ?? "text",
                onInput: (e: Event) =>
                  opts.onUpdate((e.target as HTMLInputElement).value),
              }),
            ]);

          const Select = (opts: {
            label: string;
            value: string;
            options: readonly string[];
            onUpdate: (v: string) => void;
          }) =>
            h("label", { class: "block" }, [
              h(
                "div",
                { class: "mb-1 text-xs font-medium text-slate-300" },
                opts.label
              ),
              h(
                "select",
                {
                  class:
                    "w-full appearance-none rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 " +
                    "shadow-sm outline-none focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-400/20",
                  value: opts.value,
                  onChange: (e: Event) =>
                    opts.onUpdate((e.target as HTMLSelectElement).value),
                },
                opts.options.map((o) => h("option", { value: o }, o))
              ),
            ]);

          return () =>
            h("div", { class: "space-y-6" }, [
              h(
                "div",
                {
                  class:
                    "rounded-2xl border border-white/10 bg-white/5 px-5 py-4 shadow-[0_0_0_1px_rgba(255,255,255,0.04)] backdrop-blur",
                },
                [
                  h(
                    "div",
                    {
                      class:
                        "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
                    },
                    [
                      h("div", { class: "space-y-1" }, [
                        h(
                          "h1",
                          { class: "text-xl font-semibold tracking-tight" },
                          "Employees"
                        ),
                        h(
                          "p",
                          { class: "text-sm text-slate-300" },
                          "Modern employee directory UI (mock data for now)."
                        ),
                      ]),
                      h("div", { class: "flex items-center gap-3" }, [
                        h(
                          "div",
                          { class: "hidden sm:flex items-center gap-3" },
                          [
                            h(
                              "div",
                              {
                                class:
                                  "rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200",
                              },
                              `Total: ${employees.value.length}`
                            ),
                            h(
                              "div",
                              {
                                class:
                                  "rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200",
                              },
                              `Active: ${activeCount.value}`
                            ),
                          ]
                        ),
                        h(
                          "button",
                          {
                            class:
                              "rounded-xl bg-indigo-500 px-4 py-2 text-sm font-medium text-white shadow-sm " +
                              "hover:bg-indigo-400 active:bg-indigo-500/90 focus:outline-none focus:ring-2 focus:ring-indigo-400/30",
                            onClick: startCreate,
                          },
                          "New Employee"
                        ),
                      ]),
                    ]
                  ),
                ]
              ),

              h("div", { class: "grid grid-cols-1 gap-6 lg:grid-cols-12" }, [
                h(
                  "section",
                  {
                    class:
                      "lg:col-span-7 rounded-2xl border border-white/10 bg-white/5 shadow-[0_0_0_1px_rgba(255,255,255,0.04)] backdrop-blur",
                  },
                  [
                    h(
                      "div",
                      {
                        class:
                          "flex items-center gap-3 border-b border-white/10 px-5 py-4",
                      },
                      [
                        h("div", { class: "flex-1" }, [
                          h("div", { class: "relative" }, [
                            h("input", {
                              class:
                                "w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 pr-10 text-sm text-slate-100 " +
                                "placeholder:text-slate-400 outline-none focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-400/20",
                              placeholder:
                                "Search employees (name, email, department, role)...",
                              value: query.value,
                              onInput: (e: Event) =>
                                (query.value = (e.target as HTMLInputElement).value),
                            }),
                            h(
                              "div",
                              {
                                class:
                                  "pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400",
                              },
                              "⌘K"
                            ),
                          ]),
                        ]),
                      ]
                    ),
                    h("div", { class: "overflow-hidden" }, [
                      h("table", { class: "w-full table-fixed" }, [
                        h("thead", {}, [
                          h("tr", { class: "text-left text-xs text-slate-300" }, [
                            h(
                              "th",
                              { class: "w-5/12 px-5 py-3 font-medium" },
                              "Employee"
                            ),
                            h(
                              "th",
                              { class: "w-3/12 px-5 py-3 font-medium" },
                              "Department"
                            ),
                            h(
                              "th",
                              { class: "w-2/12 px-5 py-3 font-medium" },
                              "Status"
                            ),
                            h(
                              "th",
                              { class: "w-2/12 px-5 py-3 text-right font-medium" },
                              "Actions"
                            ),
                          ]),
                        ]),
                        h(
                          "tbody",
                          { class: "divide-y divide-white/10" },
                          filteredEmployees.value.length
                            ? filteredEmployees.value.map((e) => {
                                const isSelected = selectedId.value === e.id;
                                return h(
                                  "tr",
                                  {
                                    class:
                                      "group cursor-pointer transition " +
                                      (isSelected
                                        ? "bg-indigo-500/10"
                                        : "hover:bg-white/5"),
                                    onClick: () => startEdit(e.id),
                                  },
                                  [
                                    h("td", { class: "px-5 py-4 align-top" }, [
                                      h(
                                        "div",
                                        { class: "flex items-start gap-3" },
                                        [
                                          h(
                                            "div",
                                            {
                                              class:
                                                "mt-0.5 grid h-10 w-10 place-items-center rounded-xl " +
                                                "bg-gradient-to-br from-indigo-500/30 to-fuchsia-500/20 " +
                                                "text-sm font-semibold text-slate-100 ring-1 ring-white/10",
                                            },
                                            `${e.firstName.slice(0, 1)}${e.lastName.slice(
                                              0,
                                              1
                                            )}`
                                          ),
                                          h("div", { class: "min-w-0" }, [
                                            h(
                                              "div",
                                              {
                                                class:
                                                  "truncate text-sm font-semibold text-slate-100",
                                              },
                                              `${e.firstName} ${e.lastName}`
                                            ),
                                            h(
                                              "div",
                                              {
                                                class:
                                                  "truncate text-xs text-slate-300",
                                              },
                                              e.email
                                            ),
                                          ]),
                                        ]
                                      ),
                                    ]),
                                    h("td", { class: "px-5 py-4 align-top" }, [
                                      h(
                                        "div",
                                        { class: "text-sm text-slate-100" },
                                        e.department
                                      ),
                                      h(
                                        "div",
                                        { class: "text-xs text-slate-300" },
                                        e.role
                                      ),
                                    ]),
                                    h("td", { class: "px-5 py-4 align-top" }, [
                                      h(
                                        "span",
                                        {
                                          class:
                                            "inline-flex items-center rounded-full px-2 py-1 text-xs font-medium " +
                                            (e.status === "Active"
                                              ? "border border-emerald-400/20 bg-emerald-500/10 text-emerald-200"
                                              : "border border-amber-400/20 bg-amber-500/10 text-amber-200"),
                                        },
                                        e.status
                                      ),
                                    ]),
                                    h(
                                      "td",
                                      { class: "px-5 py-4 align-top text-right" },
                                      [
                                        h(
                                          "button",
                                          {
                                            class:
                                              "rounded-lg px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/5",
                                            onClick: (ev: Event) => {
                                              ev.stopPropagation();
                                              startEdit(e.id);
                                            },
                                          },
                                          "Edit"
                                        ),
                                        h(
                                          "button",
                                          {
                                            class:
                                              "ml-1 rounded-lg px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/10",
                                            onClick: (ev: Event) => {
                                              ev.stopPropagation();
                                              remove(e.id);
                                            },
                                          },
                                          "Delete"
                                        ),
                                      ]
                                    ),
                                  ]
                                );
                              })
                            : [
                                h("tr", {}, [
                                  h(
                                    "td",
                                    {
                                      class:
                                        "px-5 py-10 text-center text-sm text-slate-300",
                                      colSpan: 4,
                                    },
                                    "No employees match your search."
                                  ),
                                ]),
                              ]
                        ),
                      ]),
                    ]),
                  ]
                ),

                h(
                  "aside",
                  {
                    class:
                      "lg:col-span-5 rounded-2xl border border-white/10 bg-white/5 shadow-[0_0_0_1px_rgba(255,255,255,0.04)] backdrop-blur",
                  },
                  [
                    h(
                      "div",
                      {
                        class:
                          "flex items-center justify-between border-b border-white/10 px-5 py-4",
                      },
                      [
                        h("div", { class: "space-y-1" }, [
                          h(
                            "div",
                            { class: "text-sm font-semibold text-slate-100" },
                            mode.value === "create"
                              ? "Create Employee"
                              : "Edit Employee"
                          ),
                          h(
                            "div",
                            { class: "text-xs text-slate-300" },
                            mode.value === "create"
                              ? "Add a new team member."
                              : selectedEmployee.value
                                ? `Editing: ${selectedEmployee.value.firstName} ${selectedEmployee.value.lastName}`
                                : "Select an employee from the list."
                          ),
                        ]),
                        h("div", { class: "flex items-center gap-2" }, [
                          h(
                            "button",
                            {
                              class:
                                "rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200 hover:bg-white/10",
                              onClick: () => (panelOpen.value = !panelOpen.value),
                            },
                            panelOpen.value ? "Collapse" : "Expand"
                          ),
                        ]),
                      ]
                    ),

                    panelOpen.value
                      ? h("div", { class: "p-5" }, [
                          h(
                            "div",
                            {
                              class:
                                "grid grid-cols-1 gap-4 sm:grid-cols-2",
                            },
                            [
                              Field({
                                label: "First name",
                                value: draft.value.firstName,
                                placeholder: "e.g. Ava",
                                onUpdate: (v) => (draft.value.firstName = v),
                              }),
                              Field({
                                label: "Last name",
                                value: draft.value.lastName,
                                placeholder: "e.g. Johnson",
                                onUpdate: (v) => (draft.value.lastName = v),
                              }),
                              Field({
                                label: "Email",
                                value: draft.value.email,
                                placeholder: "name@company.com",
                                type: "email",
                                onUpdate: (v) => (draft.value.email = v),
                              }),
                              Field({
                                label: "Phone",
                                value: draft.value.phone,
                                placeholder: "+1 (555) ...",
                                onUpdate: (v) => (draft.value.phone = v),
                              }),
                              Field({
                                label: "Department",
                                value: draft.value.department,
                                placeholder: "Engineering",
                                onUpdate: (v) => (draft.value.department = v),
                              }),
                              Field({
                                label: "Role",
                                value: draft.value.role,
                                placeholder: "Frontend Engineer",
                                onUpdate: (v) => (draft.value.role = v),
                              }),
                              Select({
                                label: "Status",
                                value: draft.value.status,
                                options: ["Active", "Inactive"] as const,
                                onUpdate: (v) =>
                                  (draft.value.status = v as EmployeeStatus),
                              }),
                              Field({
                                label: "Hire date",
                                value: draft.value.hireDate,
                                type: "date",
                                onUpdate: (v) => (draft.value.hireDate = v),
                              }),
                            ]
                          ),

                          h("div", { class: "mt-5 flex flex-wrap gap-3" }, [
                            h(
                              "button",
                              {
                                class:
                                  "rounded-xl bg-indigo-500 px-4 py-2 text-sm font-medium text-white shadow-sm " +
                                  "hover:bg-indigo-400 active:bg-indigo-500/90 focus:outline-none focus:ring-2 focus:ring-indigo-400/30",
                                onClick: save,
                              },
                              mode.value === "create"
                                ? "Create"
                                : "Save changes"
                            ),
                            h(
                              "button",
                              {
                                class:
                                  "rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/10",
                                onClick: cancel,
                              },
                              "Cancel"
                            ),
                            mode.value === "edit" && selectedId.value
                              ? h(
                                  "button",
                                  {
                                    class:
                                      "ml-auto rounded-xl border border-rose-400/20 bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-200 hover:bg-rose-500/15",
                                    onClick: () =>
                                      remove(selectedId.value as string),
                                  },
                                  "Delete"
                                )
                              : null,
                          ]),

                          h(
                            "div",
                            {
                              class:
                                "mt-5 rounded-xl border border-white/10 bg-black/10 p-4 text-xs text-slate-300",
                            },
                            [
                              h(
                                "div",
                                { class: "font-medium text-slate-200" },
                                "Note"
                              ),
                              h(
                                "p",
                                { class: "mt-1 leading-relaxed" },
                                "This is UI-only for now. Data is stored in memory and resets on refresh."
                              ),
                            ]
                          ),
                        ])
                      : h(
                          "div",
                          { class: "p-5 text-sm text-slate-300" },
                          "Panel collapsed."
                        ),
                  ]
                ),
              ]),
            ]);
        },
      });

      app = createApp(Root);
      app.mount(el);
    })();

    return () => {
      cancelled = true;
      app?.unmount();
    };
  }, []);

  return <div ref={mountRef} />;
}
