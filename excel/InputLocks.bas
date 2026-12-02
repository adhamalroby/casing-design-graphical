Attribute VB_Name = "InputLocks"
Option Explicit
'==========================================================================
' INPUT sheet macros:
'  * Formation pressure: typing a number in B7 (psi) automatically CLEARS D7 (gradient);
'    typing a number in D7 automatically clears B7. Nothing has to be deleted by hand.
'    The cell that is not in use is shown in grey but stays editable.
'  * Mud weight B6 stays locked until a density unit is chosen in G20.
'  * Sheet is protected WITHOUT a password; only yellow input cells are editable.
'
' SETUP (once):
'  1) Save the workbook as "Excel Macro-Enabled Workbook (*.xlsm)".
'  2) Alt+F11 > File > Import File... > choose InputLocks.bas
'  3) Excel > File > Options > Trust Center > Trust Center Settings > Macro Settings >
'     tick "Trust access to the VBA project object model".
'  4) Alt+F8 > run  InstallMacros  (it adds the two small event handlers for you).
'  5) Save. From now on just open the file and click "Enable Content".
'
' If step 3/4 is not possible, paste these by hand:
'   in the INPUT sheet module:
'       Private Sub Worksheet_Change(ByVal Target As Range)
'           HandleInputChange Me, Target
'       End Sub
'   in the ThisWorkbook module:
'       Private Sub Workbook_Open()
'           ApplyInputLocks Me.Worksheets("INPUT")
'       End Sub
'==========================================================================

Private Const COL_INPUT As Long = 13431551   'RGB(255,242,204) yellow
Private Const COL_LOCKED As Long = 14277081  'RGB(217,217,217) grey

Public Sub HandleInputChange(ByVal ws As Worksheet, ByVal Target As Range)
    If Intersect(Target, ws.Range("B7,D7,G20")) Is Nothing Then Exit Sub
    On Error GoTo CleanUp
    Application.EnableEvents = False
    ws.Unprotect
    If Not Intersect(Target, ws.Range("B7")) Is Nothing Then
        If HasValue(ws.Range("B7")) Then ws.Range("D7").ClearContents
    End If
    If Not Intersect(Target, ws.Range("D7")) Is Nothing Then
        If HasValue(ws.Range("D7")) Then ws.Range("B7").ClearContents
    End If
CleanUp:
    Application.EnableEvents = True
    ApplyInputLocks ws
End Sub

Public Sub ApplyInputLocks(ByVal ws As Worksheet)
    Dim hasP As Boolean, hasG As Boolean, noUnit As Boolean
    On Error Resume Next
    ws.Unprotect
    hasP = HasValue(ws.Range("B7"))
    hasG = HasValue(ws.Range("D7"))
    noUnit = Not HasValue(ws.Range("G20"))
    ws.Range("B7").Locked = False
    ws.Range("D7").Locked = False
    SetLook ws.Range("B7"), (hasG And Not hasP)   'grey = not in use (still editable)
    SetLook ws.Range("D7"), hasP
    ws.Range("B6").Locked = noUnit                'mud weight locked until a unit is chosen
    SetLook ws.Range("B6"), noUnit
    ws.Protect DrawingObjects:=True, Contents:=True, UserInterfaceOnly:=True
End Sub

Private Function HasValue(ByVal c As Range) As Boolean
    HasValue = (Len(Trim$(CStr(c.Value))) > 0)
End Function

Private Sub SetLook(ByVal c As Range, ByVal isGrey As Boolean)
    If isGrey Then
        c.Interior.Color = COL_LOCKED
    Else
        c.Interior.Color = COL_INPUT
    End If
End Sub

Public Sub InstallMacros()
    Dim ws As Worksheet, cm As Object, txt As String
    Set ws = ThisWorkbook.Worksheets("INPUT")
    On Error GoTo NoAccess
    'event handler in the INPUT sheet
    Set cm = ThisWorkbook.VBProject.VBComponents(ws.CodeName).CodeModule
    txt = ""
    If cm.CountOfLines > 0 Then txt = cm.Lines(1, cm.CountOfLines)
    If InStr(txt, "HandleInputChange") = 0 Then
        cm.AddFromString "Private Sub Worksheet_Change(ByVal Target As Range)" & vbCrLf & _
                         "    HandleInputChange Me, Target" & vbCrLf & "End Sub"
    End If
    'open handler in ThisWorkbook
    Set cm = ThisWorkbook.VBProject.VBComponents(ThisWorkbook.CodeName).CodeModule
    txt = ""
    If cm.CountOfLines > 0 Then txt = cm.Lines(1, cm.CountOfLines)
    If InStr(txt, "ApplyInputLocks") = 0 Then
        cm.AddFromString "Private Sub Workbook_Open()" & vbCrLf & _
                         "    ApplyInputLocks Me.Worksheets(""INPUT"")" & vbCrLf & "End Sub"
    End If
    ApplyInputLocks ws
    MsgBox "Installed. Save the file as .xlsm.", vbInformation
    Exit Sub
NoAccess:
    MsgBox "Excel did not allow access to the VBA project." & vbCrLf & _
           "Tick 'Trust access to the VBA project object model' (File > Options > Trust Center)," & vbCrLf & _
           "or paste the two small handlers by hand (see the comments at the top of this module).", vbExclamation
End Sub
